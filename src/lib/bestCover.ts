import "server-only";
import type { BookData } from "@/lib/types";

const UA = { "User-Agent": "Minerva/1.0 (book tracker)" };

export type Probe = { url: string; w: number; h: number; bytes: number };

/** Width and height of a JPEG or PNG from its header, no dependencies. */
function dims(b: Buffer): { w: number; h: number } | null {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

export async function probe(url: string): Promise<Probe | null> {
  try {
    const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(6000), redirect: "follow" });
    if (!res.ok || !/image\/(jpeg|png)/.test(res.headers.get("content-type") ?? "")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const d = dims(buf);
    if (!d || d.w < 60 || d.h < 80) return null;
    return { url, ...d, bytes: buf.length };
  } catch {
    return null;
  }
}

async function googleVolumeId(book: BookData): Promise<string | null> {
  if (book.source === "google") return book.source_id;
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const q = book.isbn
    ? `isbn:${book.isbn.replace(/[^0-9Xx]/g, "")}`
    : `intitle:${book.title}${book.authors[0] ? `+inauthor:${book.authors[0]}` : ""}`;
  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=1&printType=books&fields=items(id)${key ? `&key=${key}` : ""}`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) return null;
    return ((await res.json()) as { items?: { id: string }[] }).items?.[0]?.id ?? null;
  } catch {
    return null;
  }
}

/** Hardcover's catalogue (free API, token in HARDCOVER_API_TOKEN). Returns its cover for this ISBN, if any. */
async function hardcoverImage(book: BookData): Promise<string | null> {
  const token = process.env.HARDCOVER_API_TOKEN;
  const isbn = (book.isbn ?? "").replace(/[^0-9Xx]/g, "");
  if (!token || isbn.length < 10) return null;
  const field = isbn.length === 13 ? "isbn_13" : "isbn_10";
  try {
    const res = await fetch("https://api.hardcover.app/v1/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
        "user-agent": "Minerva/1.0 (book tracker)",
      },
      body: JSON.stringify({
        query: `query($i:String!){editions(where:{${field}:{_eq:$i}},limit:3,order_by:{users_count:desc}){cached_image}}`,
        variables: { i: isbn },
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { editions?: { cached_image?: { url?: string; width?: number } | null }[] } };
    const imgs = (json.data?.editions ?? []).map((e) => e.cached_image).filter((i): i is { url: string; width?: number } => !!i?.url);
    imgs.sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
    return imgs[0]?.url ?? null;
  } catch {
    return null;
  }
}

/**
 * The sharpest real cover for a book. Candidates: the saved one, Hardcover, Open Library by cover id and by
 * ISBN (large), and Google Books at 800 px. Each is downloaded and measured; a candidate wins only
 * if it is a plausible cover shape and matches the others' proportions (this rejects Google's grey
 * "image not available" picture). Returns the saved URL when nothing is better.
 */
export async function bestCover(book: BookData): Promise<string | null> {
  const saved = book.cover_url;
  const urls = new Set<string>();
  if (saved) urls.add(saved.replace(/&edge=curl/, ""));
  const olId = saved?.match(/openlibrary\.org\/b\/id\/(\d+)-/)?.[1];
  if (olId) urls.add(`https://covers.openlibrary.org/b/id/${olId}-L.jpg`);
  const isbn = (book.isbn ?? "").replace(/[^0-9Xx]/g, "");
  if (isbn.length >= 10) urls.add(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`);
  const hc = await hardcoverImage(book);
  if (hc) urls.add(hc);
  const gid = await googleVolumeId(book);
  if (gid) urls.add(`https://books.google.com/books/content?id=${gid}&printsec=frontcover&img=1&fife=w800&source=gbs_api`);

  const got = (await Promise.all([...urls].map(probe))).filter((p): p is Probe => p !== null);
  const ok = got.filter((p) => p.w / p.h > 0.45 && p.w / p.h < 0.85 && p.bytes > 5000);
  if (!ok.length) return saved;
  const ratios = ok.map((p) => p.w / p.h).sort((a, b) => a - b);
  const median = ratios[Math.floor(ratios.length / 2)];
  const agree = ok.filter((p) => Math.abs(p.w / p.h / median - 1) < 0.15);
  const best = (agree.length ? agree : ok).reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
  return best.url;
}
