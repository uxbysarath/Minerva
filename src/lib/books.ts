import type { BookData } from "@/lib/types";

const UA = { "User-Agent": "Minerva/1.0 (book tracker)" };

type OLDoc = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  isbn?: string[];
  number_of_pages_median?: number;
};

type GBVolume = {
  id: string;
  volumeInfo: {
    title?: string;
    authors?: string[];
    publishedDate?: string;
    pageCount?: number;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    industryIdentifiers?: { type: string; identifier: string }[];
  };
};

const https = (u?: string) => u?.replace(/^http:/, "https:").replace("&edge=curl", "");

function pickIsbn(list?: string[]) {
  if (!list?.length) return null;
  return list.find((i) => i.length === 13) ?? list[0] ?? null;
}

function fromOpenLibrary(d: OLDoc): BookData {
  return {
    source: "openlibrary",
    source_id: d.key.replace("/works/", ""),
    title: d.title,
    authors: d.author_name ?? [],
    cover_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
    isbn: pickIsbn(d.isbn),
    page_count: d.number_of_pages_median ?? null,
    published_year: d.first_publish_year ?? null,
  };
}

function fromGoogle(v: GBVolume): BookData | null {
  const i = v.volumeInfo;
  if (!i.title) return null;
  const ids = i.industryIdentifiers ?? [];
  const isbn = (ids.find((x) => x.type === "ISBN_13") ?? ids.find((x) => x.type === "ISBN_10"))?.identifier ?? null;
  const year = parseInt(i.publishedDate ?? "", 10);
  return {
    source: "google",
    source_id: v.id,
    title: i.title,
    authors: i.authors ?? [],
    cover_url: https(i.imageLinks?.thumbnail ?? i.imageLinks?.smallThumbnail) ?? null,
    isbn,
    page_count: i.pageCount ?? null,
    published_year: Number.isFinite(year) ? year : null,
  };
}

async function googleSearch(q: string, max = 12): Promise<BookData[]> {
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const url =
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${max}&printType=books` +
    (key ? `&key=${key}` : "");
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return [];
  const json = (await res.json()) as { items?: GBVolume[] };
  return (json.items ?? []).map(fromGoogle).filter((b): b is BookData => !!b);
}

async function openLibrarySearch(q: string): Promise<BookData[]> {
  const fields = "key,title,author_name,first_publish_year,cover_i,isbn,number_of_pages_median";
  const res = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=12&fields=${fields}`,
    { headers: UA, signal: AbortSignal.timeout(6000) },
  );
  if (!res.ok) throw new Error(`Open Library ${res.status}`);
  const json = (await res.json()) as { docs?: OLDoc[] };
  return (json.docs ?? []).filter((d) => d.title).map(fromOpenLibrary);
}

/** Open Library first; Google Books fills missing covers and covers outages. */
export async function searchBooks(q: string): Promise<BookData[]> {
  let results: BookData[] = [];
  try {
    results = await openLibrarySearch(q);
  } catch {
    // fall through to Google
  }
  if (results.length === 0) {
    try {
      return await googleSearch(q);
    } catch {
      return [];
    }
  }
  // Fill missing covers from Google Books (one shared lookup, best effort).
  if (results.some((b) => !b.cover_url)) {
    try {
      const g = await googleSearch(q, 20);
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
      for (const b of results) {
        if (b.cover_url) continue;
        const m = g.find(
          (x) => x.cover_url && norm(x.title) === norm(b.title),
        );
        if (m) {
          b.cover_url = m.cover_url;
          b.isbn ??= m.isbn;
          b.page_count ??= m.page_count;
        }
      }
    } catch {
      // covers are optional
    }
  }
  return results;
}
