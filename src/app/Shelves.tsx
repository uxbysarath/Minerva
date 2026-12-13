"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import ShelfGrid from "@/components/ShelfGrid";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import Stars from "@/components/Stars";
import { moveShelf } from "@/app/actions";
import { resolveCover } from "@/lib/coverUrl";
import { STATUSES, STATUS_LABEL, type ShelfItem, type Status } from "@/lib/types";

const NEXT: Record<Status, { to: Status; label: string }> = {
  want: { to: "reading", label: "Start reading" },
  reading: { to: "read", label: "Finished" },
  read: { to: "want", label: "Read again" },
};

/** All items are loaded once; switching shelf/view is pure client state, so it is instant. */
export default function Shelves({
  items,
  initialShelf,
  initialView,
}: {
  items: ShelfItem[];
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

  // While the browser is idle, quietly fetch sharp covers for the first books of the other shelves,
  // so switching shelves shows them at once. Everything further down loads only as you scroll to it.
  useEffect(() => {
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 600));
    idle(() => {
      for (const s of STATUSES) {
        if (s === shelf) continue;
        items
          .filter((i) => i.status === s && i.book.cover_url)
          .slice(0, 8)
          .forEach((i) => void resolveCover(i.book.cover_url!, i.book.isbn, 480));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const total = items.length;
  return (
    <>
      <div className="flex items-end justify-between gap-4 pt-8 sm:pt-12">
        <div className="min-w-0">
          <h1 className="t-display text-[2.6rem] sm:text-6xl">Shelves</h1>
          <p className="mt-2 text-lg text-muted">
            {total === 0 ? "Nothing here yet" : `${total} ${total === 1 ? "book" : "books"}`}
            {counts.reading > 0 && ` · ${counts.reading} reading now`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView(view === "grid" ? "list" : "grid")}
          aria-label={view === "grid" ? "Switch to list view" : "Switch to shelf view"}
          title={view === "grid" ? "List view" : "Shelf view"}
          className="mb-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card text-ink transition hover:bg-[#d3dff2] active:scale-95"
        >
          {view === "grid" ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M8.500 6h12M8.500 12h12M8.500 18h12" />
              <circle cx="4.200" cy="6" r="0.700" />
              <circle cx="4.200" cy="12" r="0.700" />
              <circle cx="4.200" cy="18" r="0.700" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <rect x="3.500" y="3.500" width="7" height="7" rx="1.500" />
              <rect x="13.500" y="3.500" width="7" height="7" rx="1.500" />
              <rect x="3.500" y="13.500" width="7" height="7" rx="1.500" />
              <rect x="13.500" y="13.500" width="7" height="7" rx="1.500" />
            </svg>
          )}
        </button>
      </div>

      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" role="group" aria-label="Shelf">
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setShelf(s)} aria-pressed={s === shelf} className="chip">
            {STATUS_LABEL[s]}
            <span className="chip-n">{counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="mt-8" key={shelf + view}>
        {shown.length === 0 ? (
          <Empty shelf={shelf} total={items.length} />
        ) : view === "grid" ? (
          <ShelfGrid items={shown} linkTo={(i) => `/book/${i.id}`} />
        ) : (
          <ul className="divide-y divide-line">
            {shown.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <Link href={`/book/${i.id}`} className="shrink-0">
                  <Cover url={i.book.cover_url} isbn={i.book.isbn} title={i.book.title} small className="w-14" />
                </Link>
                <Link href={`/book/${i.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-serif text-base">{i.book.title}</p>
                  <p className="truncate text-sm text-muted">{i.book.authors.join(", ")}</p>
                  <div className="mt-1">
                    <Stars value={i.rating} size={12} />
                  </div>
                </Link>
                <form action={moveShelf.bind(null, i.id, NEXT[shelf].to)}>
                  <button className="btn-outline !min-h-11 !px-4 !py-2 !text-sm">{NEXT[shelf].label}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Empty({ shelf, total }: { shelf: Status; total: number }) {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-card">
        <StatusIcon status={shelf} size={36} color={STATUS_COLOR[shelf]} />
      </span>
      <p className="t-display mt-5 text-2xl">
        {total === 0 ? "Your shelves are empty" : `Nothing in “${STATUS_LABEL[shelf]}” yet`}
      </p>
      <p className="mt-2 max-w-xs text-base text-muted">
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

