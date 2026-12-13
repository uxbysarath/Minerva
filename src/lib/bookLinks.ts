import type { BookData } from "@/lib/types";

export type BookLink = { name: string; url: string; logo: string; note: string };
export type BookLinkGroup = { id: "buy" | "borrow" | "reviews" | "more"; label: string; links: BookLink[] };

const cleanIsbn = (v: string | null) => (v ? v.replace(/[^0-9Xx]/g, "") : "");
const q = encodeURIComponent;

/** ISBN-10 to ISBN-13 (Bookshop.org addresses books by ISBN-13). */
function toIsbn13(isbn: string): string {
  if (isbn.length === 13) return isbn;
  if (isbn.length !== 10) return "";
  const core = "978" + isbn.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(core[i]) * (i % 2 ? 3 : 1);
  return core + String((10 - (sum % 10)) % 10);
}

/**
 * Where to find a book elsewhere. Plain search links built from the ISBN (or title and author),
 * with no affiliate tags and nothing sent about the reader.
 */
export function bookLinkGroups(b: Pick<BookData, "title" | "authors" | "isbn" | "source" | "source_id">): BookLinkGroup[] {
  const isbn = cleanIsbn(b.isbn);
  const text = `${b.title} ${b.authors[0] ?? ""}`.trim();
  const term = isbn.length >= 10 ? isbn : text;

  const openLibrary =
    b.source === "openlibrary" && /^OL\w+W$/.test(b.source_id)
      ? `https://openlibrary.org/works/${b.source_id}`
      : `https://openlibrary.org/search?q=${q(term)}`;
  const googleBooks =
    b.source === "google" ? `https://books.google.com/books?id=${q(b.source_id)}` : `https://www.google.com/search?tbm=bks&q=${q(term)}`;

  // Optional affiliate setup (Vercel env vars). Unset means plain links and no disclosure.
  const amazonHost = /^[a-z.]+$/.test(process.env.AMAZON_DOMAIN ?? "") ? process.env.AMAZON_DOMAIN! : "www.amazon.com";
  const amazonTag = process.env.AMAZON_ASSOCIATE_TAG?.replace(/[^A-Za-z0-9_-]/g, "");
  const amazon = `https://${amazonHost}/s?k=${q(term)}&i=stripbooks${amazonTag ? `&tag=${amazonTag}` : ""}`;

  // Bookshop.org: a book page by ISBN-13 when we have one, else a search; both carry the affiliate ID.
  const bookshopId = process.env.BOOKSHOP_AFFILIATE_ID?.replace(/\D/g, "");
  const isbn13 = toIsbn13(isbn);
  const bookshop =
    bookshopId && isbn13
      ? `https://bookshop.org/a/${bookshopId}/${isbn13}`
      : `https://bookshop.org/search?keywords=${q(term)}${bookshopId ? `&affiliate=${bookshopId}` : ""}`;

  return [
    {
      id: "buy",
      label: "Buy",
      links: [
        { name: "Amazon", url: amazon, logo: "/brands/amazon.svg", note: "Buy new" },
        { name: "AbeBooks", url: `https://www.abebooks.com/servlet/SearchResults?kn=${q(term)}`, logo: "/brands/abebooks.png", note: "Used and rare editions" },
        { name: "Bookshop.org", url: bookshop, logo: "/brands/bookshop.png", note: "Supports local bookstores" },
      ],
    },
    {
      id: "borrow",
      label: "Borrow",
      links: [
        { name: "WorldCat", url: `https://search.worldcat.org/search?q=${q(term)}`, logo: "/brands/worldcat.png", note: "Find it in a library" },
        { name: "Open Library", url: openLibrary, logo: "/brands/openlibrary.png", note: "Borrow a digital copy" },
      ],
    },
    {
      id: "reviews",
      label: "Reviews",
      links: [
        { name: "Goodreads", url: `https://www.goodreads.com/search?q=${q(term)}`, logo: "/brands/goodreads.svg", note: "Ratings and reviews" },
        { name: "StoryGraph", url: `https://app.thestorygraph.com/browse?search_term=${q(term)}`, logo: "/brands/thestorygraph.svg", note: "Reviews and moods" },
        { name: "Google Books", url: googleBooks, logo: "/brands/google.png", note: "Preview the book" },
      ],
    },
  ];
}

/** True when an affiliate tag is configured, so the page must say so. */
export const hasAffiliate = () => Boolean(process.env.AMAZON_ASSOCIATE_TAG || process.env.BOOKSHOP_AFFILIATE_ID);
