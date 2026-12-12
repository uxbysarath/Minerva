"use client";

import { useState } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import { moveShelf } from "@/app/actions";
import { STATUSES, STATUS_LABEL, type ShelfItem, type Status } from "@/lib/types";

const NEXT: Record<Status, { to: Status; label: string }> = {
  want: { to: "reading", label: "Start reading" },
  reading: { to: "read", label: "Finished" },
  read: { to: "want", label: "Read again" },
};

/** All items are loaded once; switching shelf/view is pure client state, so it is instant. */
export default function Shelves({
  items,
  showSuggest,
  initialShelf,
  initialView,
}: {
  items: ShelfItem[];
  showSuggest: boolean;
  initialShelf: Status;
  initialView: "grid" | "list";
}) {
  const [shelf, setShelfState] = useState<Status>(initialShelf);
  const [view, setViewState] = useState<"grid" | "list">(initialView);

  const counts = { want: 0, reading: 0, read: 0 } as Record<Status, number>;
  items.forEach((i) => counts[i.status]++);
  const shown = items
    .filter((i) => i.status === shelf)
    .sort((a, b) =>
      shelf === "read"
        ? (b.finished_at ?? "").localeCompare(a.finished_at ?? "")
        : b.created_at.localeCompare(a.created_at),
    );

  const sync = (s: Status, v: "grid" | "list") => {
    // Keep the URL shareable/reload-safe without triggering a server round trip.
    window.history.replaceState(null, "", `/?shelf=${s}${v === "list" ? "&view=list" : ""}`);
  };
  const setShelf = (s: Status) => {
    setShelfState(s);
    sync(s, view);
  };
  const setView = (v: "grid" | "list") => {
    setViewState(v);
    sync(shelf, v);
  };

  return (
    <>
        <div className="flex items-end justify-between gap-3 border-b border-line">
          <nav className="flex gap-5 overflow-x-auto" aria-label="Shelves">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShelf(s)}
                aria-current={s === shelf ? "page" : undefined}
                className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-2 text-sm transition ${
                  s === shelf
                    ? "border-accent font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {STATUS_LABEL[s]} <span className="ml-0.5 text-muted">{counts[s]}</span>
              </button>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 pb-2 text-xs">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={view === "grid" ? "btn-quiet !bg-card !text-ink" : "btn-quiet"}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={view === "list" ? "btn-quiet !bg-card !text-ink" : "btn-quiet"}
            >
              List
            </button>
          </div>
        </div>


        {showSuggest && (
          <div className="mt-4 flex justify-end">
            <Link href="/suggest" className="btn-outline !py-1.5">
              ✦ Suggest books
            </Link>
          </div>
        )}

        {shown.length === 0 ? (
          <Empty shelf={shelf} total={items.length} />
        ) : view === "grid" ? (
          <ul className="mt-6 grid grid-cols-3 gap-x-5 gap-y-9 sm:grid-cols-4 md:grid-cols-5">
            {shown.map((i, idx) => (
              <li key={i.id}>
                <Link href={`/book/${i.id}`} className="group block">
                  <Cover
                    url={i.book.cover_url}
                    title={i.book.title}
                    priority={idx < 6}
                    className="transition duration-200 group-hover:-translate-y-1.5 group-hover:[&>.book]:shadow-[0_1px_1px_rgba(31,42,68,.18),5px_12px_16px_-4px_rgba(31,42,68,.38)]"
                  />
                  <div className="ledge" />
                  <p className="mt-3 line-clamp-2 font-serif text-sm leading-snug">{i.book.title}</p>
                  <div className="mt-1">
                    <Stars value={i.rating} size={12} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {shown.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <Link href={`/book/${i.id}`} className="shrink-0">
                  <Cover url={i.book.cover_url} title={i.book.title} small className="w-12" />
                </Link>
                <Link href={`/book/${i.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-serif text-base">{i.book.title}</p>
                  <p className="truncate text-sm text-muted">{i.book.authors.join(", ")}</p>
                  <div className="mt-1">
                    <Stars value={i.rating} size={12} />
                  </div>
                </Link>
                <form action={moveShelf.bind(null, i.id, NEXT[shelf].to)}>
                  <button className="btn-outline !px-3 !py-1.5 text-xs">{NEXT[shelf].label}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
    </>
  );
}

function Empty({ shelf, total }: { shelf: Status; total: number }) {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={72} height={72} className="opacity-40" />
      <p className="mt-4 font-serif text-xl">
        {total === 0 ? "Your shelves are empty" : `Nothing in “${STATUS_LABEL[shelf]}” yet`}
      </p>
      <p className="mt-1 max-w-xs text-sm text-muted">
        Search for a book and add it in a tap, or bring your Goodreads library over.
      </p>
      <div className="mt-5 flex gap-2">
        <Link href="/add" className="btn">
          Add a book
        </Link>
        {total === 0 && (
          <Link href="/settings#import" className="btn-outline">
            Import from Goodreads
          </Link>
        )}
      </div>
    </div>
  );
}

