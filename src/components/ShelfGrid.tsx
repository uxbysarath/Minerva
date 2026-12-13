import Link from "next/link";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import type { ShelfItem } from "@/lib/types";

/** A poster wall: big covers, quiet captions. */
export default function ShelfGrid<T extends ShelfItem = ShelfItem>({
  items,
  linkTo,
  caption,
  eager = 5,
}: {
  items: T[];
  /** Make each book a link (owner views). Public pages leave this off. */
  linkTo?: (i: T) => string;
  /** Small line under the title, e.g. whose book this is. */
  caption?: (i: T) => string;
  eager?: number;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5">
      {items.map((i, idx) => {
        const body = (
          <>
            <Cover url={i.book.cover_url} isbn={i.book.isbn} title={i.book.title} priority={idx < eager} />
            <p className="mt-3.5 line-clamp-2 font-serif text-base leading-snug">{i.book.title}</p>
            <p className="mt-0.5 truncate text-sm text-muted">{caption ? caption(i) : i.book.authors.join(", ")}</p>
            {i.rating ? (
              <div className="mt-1.5">
                <Stars value={i.rating} size={13} />
              </div>
            ) : null}
          </>
        );
        return (
          <li key={i.id} className="shelf-item min-w-0" style={{ animationDelay: `${Math.min(idx, 12) * 60}ms` }}>
            {linkTo ? (
              <Link href={linkTo(i)} className="group block">
                {body}
              </Link>
            ) : (
              <div className="group">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
