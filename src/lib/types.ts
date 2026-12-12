export type Status = "want" | "reading" | "read";

export const STATUSES: Status[] = ["want", "reading", "read"];

export const STATUS_LABEL: Record<Status, string> = {
  want: "Want to read",
  reading: "Reading",
  read: "Read",
};

export type BookData = {
  source: "openlibrary" | "google" | "goodreads";
  source_id: string;
  title: string;
  authors: string[];
  cover_url: string | null;
  isbn: string | null;
  page_count: number | null;
  published_year: number | null;
};

export type Book = BookData & { id: string };

export type ShelfItem = {
  id: string;
  status: Status;
  rating: number | null;
  note: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  books: Book;
};

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  is_public: boolean;
};

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export type ImportRow = {
  gid: string;
  title: string;
  authors: string[];
  isbn: string | null;
  pages: number | null;
  year: number | null;
  status: Status;
  rating: number | null;
  finished_at: string | null;
  note: string | null;
};

export type ImportResult = { imported: number; skipped: number; failed: number };

export const today = () => new Date().toISOString().slice(0, 10);

/** Lowercase, strip punctuation and a trailing subtitle, for loose matching. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .split(":")[0]
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
