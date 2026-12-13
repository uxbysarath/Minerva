import Link from "next/link";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import type { ShelfItem } from "@/lib/types";

/** Books standing on a shelf: big covers, a continuous ledge under each row. */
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
    <div className="bookcase">
    <ul className="-mx-3 grid grid-cols-2 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {items.map((i, idx) => {
        const body = (
          <>
            <Cover url={i.book.cover_url} title={i.book.title} priority={idx < eager} />
            <div className="ledge" />
            <p className="mt-3 line-clamp-2 font-serif text-[0.95rem] leading-snug">{i.book.title}</p>
            {caption && <p className="mt-0.5 text-sm font-medium text-muted">{caption(i)}</p>}
            <div className="mt-1">
              <Stars value={i.rating} size={13} />
            </div>
          </>
        );
        return (
          <li key={i.id} className="shelf-item px-3" style={{ animationDelay: `${Math.min(idx, 12) * 70}ms` }}>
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
    </div>
  );
}
