import ShelfTile from "@/components/ShelfTile";
import type { ShelfItem } from "@/lib/types";

/** A poster wall: books standing on a shared baseline, quiet captions. */
export default function ShelfGrid<T extends ShelfItem = ShelfItem>({
  items,
  linkTo,
  caption,
  eager = 8,
}: {
  items: T[];
  /** Make each book a link (owner views). Public pages leave this off. */
  linkTo?: (i: T) => string;
  /** Small line under the title, e.g. whose book this is. */
  caption?: (i: T) => string;
  eager?: number;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 sm:gap-x-8 md:grid-cols-4 lg:grid-cols-5">
      {items.map((i, idx) => (
        <li key={i.id} className="min-w-0">
          <ShelfTile
            href={linkTo?.(i)}
            title={i.book.title}
            cover={i.book.cover_url}
            isbn={i.book.isbn}
            line={caption ? caption(i) : i.book.authors.join(", ")}
            rating={i.rating}
            priority={idx < eager}
          />
        </li>
      ))}
    </ul>
  );
}
