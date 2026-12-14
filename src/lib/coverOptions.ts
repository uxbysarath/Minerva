import "server-only";
import { probe, type Probe } from "@/lib/bestCover";
import type { BookData } from "@/lib/types";

const UA = { "User-Agent": "Minerva/1.0 (book tracker)" };
const isbnOf = (b: BookData) => (b.isbn ?? "").replace(/[^0-9Xx]/g, "");

async function json<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(6000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Covers of other editions of the same work on Open Library (matched by work, never by title). */
async function openLibraryEditions(b: BookData): Promise<string[]> {
  let work = b.source === "openlibrary" ? `/works/${b.source_id}` : null;
  const isbn = isbnOf(b);
  if (!work && isbn.length >= 10) {
    const ed = await json<{ works?: { key: string }[] }>(`https://openlibrary.org/isbn/${isbn}.json`, { headers: UA });
    work = ed?.works?.[0]?.key ?? null;
  }
  if (!work) return [];
  const list = await json<{ entries?: { covers?: number[] }[] }>(`https://openlibrary.org${work}/editions.json?limit=40`, { headers: UA });
  const ids = new Set<number>();
  for (const e of list?.entries ?? []) for (const c of e.covers ?? []) if (c > 0) ids.add(c);
  return [...ids].slice(0, 20).map((id) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`);
}

/** Covers of other editions of the same book on Hardcover (matched through the book id of this ISBN). */
async function hardcoverEditions(b: BookData): Promise<string[]> {
  const token = process.env.HARDCOVER_API_TOKEN;
  const isbn = isbnOf(b);
  if (!token || isbn.length < 10) return [];
  const headers = {
    "content-type": "application/json",
    authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
    "user-agent": "Minerva/1.0 (book tracker)",
  };
  const gql = <T,>(query: string, variables: object) =>
    json<T>("https://api.hardcover.app/v1/graphql", { method: "POST", headers, body: JSON.stringify({ query, variables }) });
  const field = isbn.length === 13 ? "isbn_13" : "isbn_10";
  const first = await gql<{ data?: { editions?: { book_id: number }[] } }>(
    `query($i:String!){editions(where:{${field}:{_eq:$i}},limit:1){book_id}}`,
    { i: isbn },
  );
  const bookId = first?.data?.editions?.[0]?.book_id;
  if (!bookId) return [];
  const all = await gql<{ data?: { editions?: { cached_image?: { url?: string } | null }[] } }>(
    `query($b:Int!){editions(where:{book_id:{_eq:$b}},order_by:{users_count:desc},limit:30){cached_image}}`,
    { b: bookId },
  );
  return (all?.data?.editions ?? []).map((e) => e.cached_image?.url).filter((u): u is string => !!u);
}

export type CoverChoice = { url: string; w: number; h: number };

/** Every real cover we can find for this book, largest first. */
export async function coverChoices(b: BookData): Promise<CoverChoice[]> {
  const [ol, hc] = await Promise.all([openLibraryEditions(b), hardcoverEditions(b)]);
  const urls = new Set<string>();
  if (b.cover_url) urls.add(b.cover_url.replace(/&edge=curl/, ""));
  const isbn = isbnOf(b);
  if (isbn.length >= 10) urls.add(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`);
  [...hc, ...ol].forEach((u) => urls.add(u));
  const got = (await Promise.all([...urls].slice(0, 36).map(probe))).filter((p): p is Probe => p !== null);
  const seen = new Set<string>();
  return got
    .filter((p) => p.w / p.h > 0.45 && p.w / p.h < 0.85 && p.bytes > 5000)
    .sort((a, c) => c.w * c.h - a.w * a.h)
    .filter((p) => {
      const k = `${p.w}x${p.h}:${p.bytes}`; // the same picture served from two addresses
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 12)
    .map(({ url, w, h }) => ({ url, w, h }));
}

const ALLOWED = (host: string) =>
  host === "covers.openlibrary.org" ||
  host === "books.google.com" ||
  host.endsWith(".archive.org") ||
  host === "hardcover.app" ||
  host.endsWith(".hardcover.app");

/** Only addresses on the catalogues we read from may be saved as a cover. */
export function allowedCoverUrl(u: string): boolean {
  try {
    const x = new URL(u);
    return x.protocol === "https:" && ALLOWED(x.hostname);
  } catch {
    return false;
  }
}
