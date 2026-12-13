"use client";

import { useState } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import ShelfGrid from "@/components/ShelfGrid";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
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

  return (
    <>
        <nav className="grid grid-cols-3 border-b border-line" aria-label="Shelves">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShelf(s)}
              aria-current={s === shelf ? "page" : undefined}
              className={`-mb-px flex flex-col items-center gap-1 border-b-[3px] px-1 pb-3 pt-3 transition sm:flex-row sm:justify-center sm:gap-2.5 sm:pb-3.5 sm:pt-4 ${
                s === shelf
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              <span className="relative">
                <StatusIcon status={s} size={26} color={s === shelf ? STATUS_COLOR[s] : undefined} />
                <span className="absolute -right-3.5 -top-2 min-w-[1.25rem] rounded-full bg-ink px-1.5 text-center text-[11px] font-bold leading-5 text-white">
                  {counts[s]}
                </span>
              </span>
              <span className="whitespace-nowrap text-[13px] font-semibold leading-tight sm:text-base">{STATUS_LABEL[s]}</span>
            </button>
          ))}
        </nav>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="font-serif text-xl sm:text-2xl">
            {STATUS_LABEL[shelf]}
          </p>
          <div className="inline-flex rounded-xl border border-line bg-white/70 p-1" role="group" aria-label="View">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                aria-pressed={view === v}
                aria-label={v === "grid" ? "Shelf view" : "List view"}
                title={v === "grid" ? "Shelf view" : "List view"}
                className={`flex h-11 w-12 items-center justify-center rounded-lg transition ${
                  view === v ? "bg-ink text-white" : "text-muted hover:bg-card hover:text-ink"
                }`}
              >
                {v === "grid" ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <rect x="3.500" y="3.500" width="7" height="7" rx="1.500" />
                    <rect x="13.500" y="3.500" width="7" height="7" rx="1.500" />
                    <rect x="3.500" y="13.500" width="7" height="7" rx="1.500" />
                    <rect x="13.500" y="13.500" width="7" height="7" rx="1.500" />
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M8.500 6h12M8.500 12h12M8.500 18h12" />
                    <circle cx="4.200" cy="6" r="0.600" />
                    <circle cx="4.200" cy="12" r="0.600" />
                    <circle cx="4.200" cy="18" r="0.600" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <Empty shelf={shelf} total={items.length} />
        ) : view === "grid" ? (
          <div className="mt-6">
            <ShelfGrid key={shelf} items={shown} linkTo={(i) => `/book/${i.id}`} />
          </div>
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
                  <button className="btn-outline !min-h-11 !px-4 !py-2 !text-sm">{NEXT[shelf].label}</button>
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

