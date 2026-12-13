import type { BookData } from "@/lib/types";

export type BookLink = { name: string; url: string };
export type BookLinkGroup = { id: "buy" | "borrow" | "reviews" | "more"; label: string; links: BookLink[] };

const cleanIsbn = (v: string | null) => (v ? v.replace(/[^0-9Xx]/g, "") : "");
const q = encodeURIComponent;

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

  return [
    {
      id: "buy",
      label: "Buy",
      links: [
        { name: "Amazon", url: amazon },
        { name: "AbeBooks", url: `https://www.abebooks.com/servlet/SearchResults?kn=${q(term)}` },
        { name: "Bookshop.org", url: `https://bookshop.org/search?keywords=${q(term)}` },
      ],
    },
    {
      id: "borrow",
      label: "Borrow",
      links: [
        { name: "WorldCat", url: `https://search.worldcat.org/search?q=${q(term)}` },
        { name: "Open Library", url: openLibrary },
      ],
    },
    {
      id: "reviews",
      label: "Reviews",
      links: [
        { name: "Goodreads", url: `https://www.goodreads.com/search?q=${q(term)}` },
        { name: "StoryGraph", url: `https://app.thestorygraph.com/browse?search_term=${q(term)}` },
        { name: "Google Books", url: googleBooks },
      ],
    },
  ];
}

/** True when an affiliate tag is configured, so the page must say so. */
export const hasAffiliate = () => Boolean(process.env.AMAZON_ASSOCIATE_TAG);
