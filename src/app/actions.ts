"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getViewer, requireProfile } from "@/lib/auth";
import { db } from "@/lib/firebase/admin";
import { getItem, listItems } from "@/lib/data";
import { bestCover, probe } from "@/lib/bestCover";
import { allowedCoverUrl, coverChoices, type CoverChoice } from "@/lib/coverOptions";
import { SESSION_COOKIE } from "@/lib/session";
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
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Stable per-user document id, so adding the same book twice is a no-op. */
const itemId = (uid: string, b: Pick<BookData, "source" | "source_id">) =>
  `${uid}_${b.source}_${b.source_id}`.replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 300);

/* ───────────── auth & profile ───────────── */

export async function chooseUsername(formData: FormData) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  if (!USERNAME_RE.test(username)) redirect("/onboarding?error=invalid");

  const { uid, name } = viewer.user;
  const firestore = db();
  let taken = false;
  await firestore.runTransaction(async (tx) => {
    const ref = firestore.doc(`usernames/${username}`);
    const snap = await tx.get(ref);
    if (snap.exists && snap.data()?.uid !== uid) {
      taken = true;
      return;
    }
    tx.set(ref, { uid });
    tx.set(
      firestore.doc(`profiles/${uid}`),
      { username, display_name: name, is_public: true, created_at: new Date().toISOString() },
      { merge: true },
    );
  });
  if (taken) redirect("/onboarding?error=taken");
  redirect("/");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}

export async function updateSettings(formData: FormData) {
  const { user, profile } = await requireProfile();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const display_name = String(formData.get("display_name") ?? "").trim().slice(0, 60) || null;
  const is_public = formData.get("is_public") === "on";
  if (!USERNAME_RE.test(username)) redirect("/settings?msg=invalid");

  const firestore = db();
  let taken = false;
  await firestore.runTransaction(async (tx) => {
    if (username !== profile.username) {
      const next = firestore.doc(`usernames/${username}`);
      if ((await tx.get(next)).exists) {
        taken = true;
        return;
      }
      tx.set(next, { uid: user.uid });
      tx.delete(firestore.doc(`usernames/${profile.username}`));
    }
    tx.update(firestore.doc(`profiles/${user.uid}`), { username, display_name, is_public });
  });
  if (taken) redirect("/settings?msg=taken");
  revalidatePath(`/u/${profile.username}`);
  revalidatePath(`/u/${username}`);
  redirect("/settings?msg=saved");
}

export async function saveApiKey(formData: FormData) {
  const { user } = await requireProfile();
  const key = String(formData.get("api_key") ?? "").trim();
  const ref = db().doc(`userSecrets/${user.uid}`);
  if (!key) {
    await ref.delete();
    redirect("/settings?msg=keyremoved");
  }
  if (!key.startsWith("sk-ant-")) redirect("/settings?msg=badkey");
  await ref.set({ anthropic_api_key: key });
  redirect("/settings?msg=keysaved");
}

/* ───────────── shelves ───────────── */

export async function addBook(book: BookData, status: Status = "want") {
  const { user } = await requireProfile();
  if (!book?.title || !book.source || !book.source_id || !isStatus(status))
    return { ok: false as const, error: "Invalid book" };

  const cover = await bestCover(book as BookData).catch(() => book.cover_url ?? null);
  const snapshot: BookData = {
    source: book.source,
    source_id: String(book.source_id).slice(0, 150),
    title: book.title.slice(0, 500),
    authors: (book.authors ?? []).slice(0, 10).map((a) => String(a).slice(0, 200)),
    cover_url: cover ?? book.cover_url ?? null,
    isbn: book.isbn ?? null,
    page_count: book.page_count ?? null,
    published_year: book.published_year ?? null,
  };
  const id = itemId(user.uid, snapshot);
  try {
    // create() fails if the book is already on the shelf, which is fine.
    await db()
      .doc(`shelfItems/${id}`)
      .create({
        user_id: user.uid,
        book: snapshot,
        status,
        rating: null,
        note: null,
        started_at: status === "reading" ? today() : null,
        finished_at: status === "read" ? today() : null,
        created_at: new Date().toISOString(),
      });
  } catch (e) {
    if ((e as { code?: number }).code !== 6) return { ok: false as const, error: "Could not save book" };
  }
  revalidatePath("/");
  return { ok: true as const, id };
}

export async function moveShelf(id: string, status: Status) {
  const { user, profile } = await requireProfile();
  if (!isStatus(status)) return;
  const item = await getItem(user.uid, id);
  if (!item) return;
  const patch: Record<string, unknown> = { status };
  if (status === "reading" && !item.started_at) patch.started_at = today();
  if (status === "read" && !item.finished_at) patch.finished_at = today();
  await db().doc(`shelfItems/${id}`).update(patch);
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  // Moving to Read lands on the book so it can be rated right away.
  redirect(status === "read" ? `/book/${id}` : `/?shelf=${status}`);
}

export async function saveItem(id: string, formData: FormData) {
  const { user, profile } = await requireProfile();
  const item = await getItem(user.uid, id);
  if (!item) return;
  const status = String(formData.get("status"));
  const rating = Number(formData.get("rating")) || null;
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000) || null;
  const startedRaw = String(formData.get("started_at") ?? "");
  const finishedRaw = String(formData.get("finished_at") ?? "");
  if (!isStatus(status)) return;
  let finished_at = isDate(finishedRaw) ? finishedRaw : null;
  if (status === "read" && !finished_at) finished_at = today();
  await db()
    .doc(`shelfItems/${id}`)
    .update({
      status,
      rating: rating && rating >= 1 && rating <= 5 ? rating : null,
      note,
      started_at: isDate(startedRaw) ? startedRaw : null,
      finished_at,
    });
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  redirect(`/book/${id}?saved=1`);
}

export async function removeItem(id: string) {
  const { user, profile } = await requireProfile();
  if (await getItem(user.uid, id)) await db().doc(`shelfItems/${id}`).delete();
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  redirect("/");
}

/* ───────────── Goodreads import ───────────── */

export async function importBatch(rows: ImportRow[]): Promise<ImportResult> {
  const { user, profile } = await requireProfile();
  const result: ImportResult = { imported: 0, skipped: 0, failed: 0 };
  const input = Array.isArray(rows) ? rows.slice(0, 150) : [];
  const batch = input.filter(
    (r) => r && typeof r.title === "string" && r.title.trim() && isStatus(r.status),
  );
  result.failed += input.length - batch.length;
  if (!batch.length) return result;

  try {
    // Match what's already on this shelf: ISBN first, then title + author.
    const existing = await listItems(user.uid);
    const byIsbn = new Set(existing.map((i) => i.book.isbn).filter(Boolean));
    const keyOf = (title: string, author?: string) => norm(title) + "|" + norm(author ?? "");
    const byTitle = new Set(existing.map((i) => keyOf(i.book.title, i.book.authors[0])));
    const seenIds = new Set(existing.map((i) => i.id));

    const firestore = db();
    const writes = firestore.batch();
    let pending = 0;
    for (const r of batch) {
      const book: BookData = {
        source: "goodreads",
        source_id: r.gid || r.isbn || keyOf(r.title, r.authors[0]),
        title: r.title.slice(0, 500),
        authors: r.authors.slice(0, 10),
        cover_url: r.isbn ? `https://covers.openlibrary.org/b/isbn/${r.isbn}-M.jpg?default=false` : null,
        isbn: r.isbn,
        page_count: r.pages,
        published_year: r.year,
      };
      const id = itemId(user.uid, book);
      const title = keyOf(r.title, r.authors[0]);
      if ((r.isbn && byIsbn.has(r.isbn)) || byTitle.has(title) || seenIds.has(id)) {
        result.skipped++;
        continue;
      }
      byTitle.add(title);
      seenIds.add(id);
      if (r.isbn) byIsbn.add(r.isbn);
      writes.set(firestore.doc(`shelfItems/${id}`), {
        user_id: user.uid,
        book,
        status: r.status,
        rating: r.rating && r.rating >= 1 && r.rating <= 5 ? r.rating : null,
        note: r.note ? r.note.slice(0, 2000) : null,
        started_at: null,
        finished_at: r.status === "read" ? r.finished_at : null,
        created_at: new Date().toISOString(),
      });
      pending++;
    }
    if (pending) {
      await writes.commit();
      result.imported = pending;
    }
  } catch {
    result.failed = batch.length - result.skipped;
    result.imported = 0;
  }
  revalidatePath("/");
  revalidatePath(`/u/${profile.username}`);
  return result;
}



/** Re-pick the sharpest cover for books already on the shelves, a small batch at a time. */
export async function sharpenCovers() {
  const { user } = await requireProfile();
  const items = (await listItems(user.uid)) as (Awaited<ReturnType<typeof listItems>>[number] & { cover_v?: number; cover_pinned?: boolean })[];
  const todo = items.filter((i) => i.cover_v !== 2 && !i.cover_pinned);
  const batch = todo.slice(0, 12);
  await Promise.all(
    batch.map(async (i) => {
      const url = await bestCover(i.book).catch(() => i.book.cover_url);
      const ref = db().doc(`shelfItems/${i.id}`);
      await ref.update(url && url !== i.book.cover_url ? { "book.cover_url": url, cover_v: 2 } : { cover_v: 2 });
    }),
  );
  revalidatePath("/");
  return { remaining: Math.max(0, todo.length - batch.length), total: items.length };
}


/** Other covers for the same book (other editions of the same work), largest first. */
export async function getCoverChoices(id: string): Promise<CoverChoice[]> {
  const { user } = await requireProfile();
  const item = await getItem(user.uid, id);
  if (!item) return [];
  return coverChoices(item.book).catch(() => []);
}

/** Use a chosen cover for this book. The address is checked and re-measured before it is saved. */
export async function setCover(id: string, url: string) {
  const { user } = await requireProfile();
  const item = await getItem(user.uid, id);
  if (!item || typeof url !== "string" || !allowedCoverUrl(url)) return { ok: false as const };
  const p = await probe(url);
  if (!p || p.w / p.h < 0.45 || p.w / p.h > 0.85) return { ok: false as const };
  await db().doc(`shelfItems/${id}`).update({ "book.cover_url": url, cover_pinned: true });
  revalidatePath("/");
  revalidatePath(`/book/${id}`);
  revalidatePath(`/u/${(await requireProfile()).profile.username}`);
  return { ok: true as const };
}
