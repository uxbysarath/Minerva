import "server-only";
import { db } from "@/lib/firebase/admin";
import { getPublicItem } from "@/lib/profile";
import { today, type BookData, type Status } from "@/lib/types";

/** Stable per-user document id, so adding the same book twice is a no-op. */
export const itemId = (uid: string, b: Pick<BookData, "source" | "source_id">) =>
  `${uid}_${b.source}_${b.source_id}`.replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 300);

/** Put a book on a user's shelf. Already being there counts as success. */
export async function insertBook(uid: string, snapshot: BookData, status: Status) {
  const id = itemId(uid, snapshot);
  try {
    await db()
      .doc(`shelfItems/${id}`)
      .create({
        user_id: uid,
        book: snapshot,
        status,
        rating: null,
        note: null,
        started_at: status === "reading" ? today() : null,
        finished_at: status === "read" ? today() : null,
        created_at: new Date().toISOString(),
      });
  } catch (e) {
    if ((e as { code?: number }).code !== 6) return { ok: false as const };
  }
  return { ok: true as const, id };
}

export const PENDING_ADD_COOKIE = "minerva_add";

/** Copy a book from someone's public shelf onto `uid`'s "Want to read" shelf. */
export async function addSharedBook(uid: string, username: string, key: string) {
  const data = await getPublicItem(username, key);
  if (!data) return false;
  if (data.item.id.startsWith(`${uid}_`)) return true; // their own book
  const b = data.item.book;
  const r = await insertBook(
    uid,
    {
      source: b.source,
      source_id: b.source_id,
      title: b.title,
      authors: b.authors,
      cover_url: b.cover_url,
      isbn: b.isbn,
      page_count: b.page_count,
      published_year: b.published_year,
    },
    "want",
  );
  return r.ok;
}
