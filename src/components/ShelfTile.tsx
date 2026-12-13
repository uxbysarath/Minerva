"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";

/** One book on the wall. Linked tiles swing the cover open, then go to the book. */
export default function ShelfTile({
  href,
  title,
  cover,
  isbn,
  line,
  rating,
  priority,
}: {
  href?: string;
  title: string;
  cover: string | null;
  isbn: string | null;
  line: string;
  rating: number | null;
  priority: boolean;
}) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);

  const body = (
    <>
      <Cover url={cover} isbn={isbn} title={title} priority={priority} opening={opening} />
      <p className="mt-4 line-clamp-2 font-serif text-base leading-snug">{title}</p>
      <p className="mt-0.5 truncate text-sm text-muted">{line}</p>
      {rating ? (
        <div className="mt-1.5">
          <Stars value={rating} size={13} />
        </div>
      ) : null}
    </>
  );
  if (!href) return <div className="group">{body}</div>;

  return (
    <Link
      href={href}
      className="group block"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        e.preventDefault();
        setOpening(true);
        router.prefetch(href);
        setTimeout(() => router.push(href), 380);
      }}
    >
      {body}
    </Link>
  );
}
