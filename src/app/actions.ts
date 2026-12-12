"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getViewer, requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import {
  USERNAME_RE,
  norm,
  today,
  type BookData,
  type ImportResult,
  type ImportRow,
  type Status,
} from "@/lib/types";

const isStatus = (s: unknown): s is Status =>
  s === "want" || s === "reading" || s === "read";

/* ───────────── auth & profile ───────────── */

export async function chooseUsername(formData: FormData) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  if (!USERNAME_RE.test(username)) redirect("/onboarding?error=invalid");

  const { error } = await viewer.supabase
    .from("profiles")
    .update({ username })
    .eq("id", viewer.user.id);
  if (error) redirect("/onboarding?error=" + (error.code === "23505" ? "taken" : "invalid"));
  redirect("/");
}

export async function signOut() {
  const viewer = await getViewer();
  if (viewer) await viewer.supabase.auth.signOut();
  redirect("/");
}

export async function updateSettings(formData: FormData) {
  const { supabase, user, profile } = await requireProfile();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const display_name = String(formData.get("display_name") ?? "").trim().slice(0, 60) || null;
  const is_public = formData.get("is_public") === "on";
  if (!USERNAME_RE.test(username)) redirect("/settings?msg=invalid");

  const { error } = await supabase
    .from("profiles")
    .update({ username, display_name, is_public })
    .eq("id", user.id);
  if (error) redirect("/settings?msg=" + (error.code === "23505" ? "taken" : "error"));
  revalidatePath(`/u/${profile.username}`);
  revalidatePath(`/u/${username}`);
  redirect("/settings?msg=saved");
}

export async function saveApiKey(formData: FormData) {
  const { user } = await requireProfile();
  const key = String(formData.get("api_key") ?? "").trim();
  const admin = createAdminClient();
  if (!key) {
    await admin.from("user_secrets").delete().eq("user_id", user.id);
    redirect("/settings?msg=keyremoved");
  }
  if (!key.startsWith("sk-ant-")) redirect("/settings?msg=badkey");
  await admin
    .from("user_secrets")
    .upsert({ user_id: user.id, anthropic_api_key: key });
  redirect("/settings?msg=keysaved");
}

/* ───────────── shelves ───────────── */

export async function addBook(book: BookData, status: Status = "want") {
  const { supabase, user } = await requireProfile();
  if (!book?.title || !book.source || !book.source_id || !isStatus(status))
    return { ok: false as const, error: "Invalid book" };

  const snapshot = {
    source: book.source,
    source_id: book.source_id,
    title: book.title.slice(0, 500),
    authors: (book.authors ?? []).slice(0, 10),
    cover_url: book.cover_url,
    isbn: book.isbn,
    page_count: book.page_count,
    published_year: book.published_year,
  };
  const { error: upErr } = await supabase
    .from("books")
    .upsert(snapshot, { onConflict: "source,source_id", ignoreDuplicates: true });
  if (upErr) return { ok: false as const, error: upErr.message };

  const { data: row } = await supabase
    .from("books")
    .select("id")
    .eq("source", book.source)
    .eq("source_id", book.source_id)
    .single();
  if (!row) return { ok: false as const, error: "Could not save book" };

  const { error } = await supabase.from("shelf_items").upsert(
    {
      user_id: user.id,
      book_id: row.id,
      status,
      started_at: status === "reading" ? today() : null,
      finished_at: status === "read" ? today() : null,
    },
    { onConflict: "user_id,book_id", ignoreDuplicates: true },
  );
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/");
  return { ok: true as const };
}

export async function moveShelf(itemId: string, status: Status) {
  const { supabase, user, profile } = await requireProfile();
  if (!isStatus(status)) return;
  const { data: item } = await supabase
    .from("shelf_items")
    .select("started_at, finished_at")
    .eq("id", itemId)
    .eq("user_id", user.id)
    .single();
  if (!item) return;
  const patch: Record<string, unknown> = { status };
  if (status === "reading" && !item.started_at) patch.started_at = today();
  if (status === "read" && !item.finished_at) patch.finished_at = today();
  await supabase.from("shelf_items").update(patch).eq("id", itemId).eq("user_id", user.id);
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  // Moving to Read lands on the book so it can be rated right away.
  redirect(status === "read" ? `/book/${itemId}` : `/?shelf=${status}`);
}

export async function saveItem(itemId: string, formData: FormData) {
  const { supabase, user, profile } = await requireProfile();
  const status = String(formData.get("status"));
  const rating = Number(formData.get("rating")) || null;
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000) || null;
  const started_at = String(formData.get("started_at") ?? "") || null;
  let finished_at = String(formData.get("finished_at") ?? "") || null;
  if (!isStatus(status)) return;
  if (status === "read" && !finished_at) finished_at = today();
  await supabase
    .from("shelf_items")
    .update({
      status,
      rating: rating && rating >= 1 && rating <= 5 ? rating : null,
      note,
      started_at,
      finished_at,
    })
    .eq("id", itemId)
    .eq("user_id", user.id);
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  redirect(`/book/${itemId}?saved=1`);
}

export async function removeItem(itemId: string) {
  const { supabase, user, profile } = await requireProfile();
  await supabase.from("shelf_items").delete().eq("id", itemId).eq("user_id", user.id);
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  redirect("/");
}

/* ───────────── Goodreads import ───────────── */

export async function importBatch(rows: ImportRow[]): Promise<ImportResult> {
  const { supabase, user, profile } = await requireProfile();
  const result: ImportResult = { imported: 0, skipped: 0, failed: 0 };
  const batch = (Array.isArray(rows) ? rows : []).slice(0, 150).filter(
    (r) => r && typeof r.title === "string" && r.title.trim() && isStatus(r.status),
  );
  result.failed += (Array.isArray(rows) ? Math.min(rows.length, 150) : 0) - batch.length;
  if (!batch.length) return result;

  try {
    // 1. Match against books we already hold: ISBN first, then title + author.
    const isbns = [...new Set(batch.map((r) => r.isbn).filter(Boolean))] as string[];
    const titles = [...new Set(batch.map((r) => r.title))];
    const byIsbn = new Map<string, string>();
    const byTitle = new Map<string, string>();
    if (isbns.length) {
      const { data } = await supabase.from("books").select("id, isbn").in("isbn", isbns);
      data?.forEach((b) => b.isbn && byIsbn.set(b.isbn, b.id));
    }
    const { data: tm } = await supabase.from("books").select("id, title, authors").in("title", titles);
    tm?.forEach((b) => byTitle.set(norm(b.title) + "|" + norm(b.authors?.[0] ?? ""), b.id));

    const keyOf = (r: ImportRow) => norm(r.title) + "|" + norm(r.authors[0] ?? "");
    const resolved = new Map<ImportRow, string>();
    const toCreate: (BookData & { _row: ImportRow })[] = [];
    for (const r of batch) {
      const hit = (r.isbn && byIsbn.get(r.isbn)) || byTitle.get(keyOf(r));
      if (hit) resolved.set(r, hit);
      else
        toCreate.push({
          _row: r,
          source: "goodreads",
          source_id: r.gid || r.isbn || keyOf(r),
          title: r.title.slice(0, 500),
          authors: r.authors.slice(0, 10),
          cover_url: r.isbn ? `https://covers.openlibrary.org/b/isbn/${r.isbn}-M.jpg?default=false` : null,
          isbn: r.isbn,
          page_count: r.pages,
          published_year: r.year,
        });
    }

    // 2. Create snapshots for books we've never seen.
    if (toCreate.length) {
      const uniq = new Map(toCreate.map((b) => [b.source_id, b]));
      const payload = [...uniq.values()].map((b) => {
        const rest = { ...b } as Partial<typeof b>;
        delete rest._row;
        return rest;
      });
      const { error } = await supabase
        .from("books")
        .upsert(payload, { onConflict: "source,source_id", ignoreDuplicates: true });
      if (error) throw error;
      const { data } = await supabase
        .from("books")
        .select("id, source_id")
        .eq("source", "goodreads")
        .in("source_id", [...uniq.keys()]);
      const idBySource = new Map(data?.map((b) => [b.source_id, b.id]));
      for (const b of toCreate) {
        const id = idBySource.get(b.source_id);
        if (id) resolved.set(b._row, id);
      }
    }

    // 3. Add to the shelf, skipping books already there.
    const ids = [...new Set(resolved.values())];
    const { data: have } = await supabase
      .from("shelf_items")
      .select("book_id")
      .eq("user_id", user.id)
      .in("book_id", ids);
    const onShelf = new Set(have?.map((h) => h.book_id));
    const items = new Map<string, Record<string, unknown>>();
    for (const r of batch) {
      const bookId = resolved.get(r);
      if (!bookId) { result.failed++; continue; }
      if (onShelf.has(bookId) || items.has(bookId)) { result.skipped++; continue; }
      items.set(bookId, {
        user_id: user.id,
        book_id: bookId,
        status: r.status,
        rating: r.rating && r.rating >= 1 && r.rating <= 5 ? r.rating : null,
        note: r.note ? r.note.slice(0, 2000) : null,
        finished_at: r.status === "read" ? r.finished_at : null,
      });
    }
    if (items.size) {
      const { error } = await supabase.from("shelf_items").insert([...items.values()]);
      if (error) {
        result.failed += items.size;
      } else {
        result.imported += items.size;
      }
    }
  } catch {
    result.failed = batch.length - result.skipped - result.imported;
  }
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  return result;
}
