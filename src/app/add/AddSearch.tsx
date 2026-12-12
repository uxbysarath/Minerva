"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import { addBook } from "@/app/actions";
import type { BookData, Status } from "@/lib/types";
import { STATUSES, STATUS_LABEL } from "@/lib/types";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import ShelfLoader from "@/components/ShelfLoader";

const key = (b: BookData) => `${b.source}:${b.source_id}`;

export default function AddSearch() {
  const [q, setQ] = useState("");
  const [settled, setSettled] = useState<{ term: string; results: BookData[] } | null>(null);
  const [added, setAdded] = useState<Record<string, { status: Status; id: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const term = q.trim();
  const active = term.length >= 2;
  const loading = active && settled?.term !== term;
  const results = active && settled ? settled.results : null;

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: ctrl.signal,
        });
        const json = await res.json();
        setSettled({ term, results: json.results ?? [] });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSettled({ term, results: [] });
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  function add(book: BookData, status: Status) {
    setError(null);
    start(async () => {
      const res = await addBook(book, status);
      if (res.ok) setAdded((a) => ({ ...a, [key(book)]: { status, id: res.id } }));
      else setError(res.error);
    });
  }

  return (
    <div className="mt-7">
      <div className="relative max-w-3xl">
        <svg
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted"
          width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          autoFocus
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by title, author or ISBN"
          className="field !rounded-2xl !border-2 !border-ink/15 !bg-white !py-4 !pl-14 !pr-5 !text-xl shadow-[0_6px_24px_-12px_rgba(31,42,68,0.35)] focus:!border-accent"
          aria-label="Search books"
        />
      </div>
      {error && <p className="mt-3 text-base font-medium text-red-800" role="alert">{error}</p>}

      <ul className="mt-8 grid gap-x-12 md:grid-cols-2" aria-busy={loading}>
        {!loading && results?.map((b) => {
          const done = added[key(b)];
          const detail =
            b.source === "openlibrary"
              ? `https://openlibrary.org/works/${b.source_id}`
              : `https://books.google.com/books?id=${b.source_id}`;
          const href = done ? `/book/${done.id}` : detail;
          const ext = !done;
          const linkProps = ext ? { target: "_blank", rel: "noopener noreferrer" } : {};
          return (
            <li key={key(b)} className="flex gap-5 border-b border-line py-6">
              <a href={href} {...linkProps} className="group block shrink-0" aria-label={`${b.title}${ext ? " (opens details in a new tab)" : ""}`}>
                <Cover url={b.cover_url} title={b.title} natural className="w-28 sm:w-32" />
              </a>
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="font-serif text-xl leading-snug sm:text-2xl">
                  <a href={href} {...linkProps} className="underline-offset-4 hover:underline">
                    {b.title}
                  </a>
                </h2>
                <p className="mt-1 text-base text-muted">
                  {b.authors.slice(0, 2).join(", ") || "Unknown author"}
                  {b.published_year ? ` · ${b.published_year}` : ""}
                </p>
                <div className="mt-auto pt-4">
                  {done ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-card px-4 py-2 text-base font-semibold text-ink">
                        <StatusIcon status={done.status} size={24} color={STATUS_COLOR[done.status]} filled />
                        On {STATUS_LABEL[done.status]}
                      </span>
                      <Link href={`/book/${done.id}`} className="text-base font-medium underline underline-offset-4">
                        Rate or add a note
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2.5" role="group" aria-label={`Add ${b.title} to a shelf`}>
                      {STATUSES.map((st) => (
                        <button
                          key={st}
                          disabled={pending}
                          onClick={() => add(b, st)}
                          title={`Add to ${STATUS_LABEL[st]}`}
                          className="flex min-h-[4.5rem] w-24 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-ink/15 bg-white px-2 py-2.5 text-ink transition hover:border-ink hover:bg-card active:scale-95 disabled:opacity-60"
                        >
                          <StatusIcon status={st} size={30} color={STATUS_COLOR[st]} />
                          <span className="text-sm font-semibold leading-tight">{STATUS_LABEL[st]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {loading && (
        <div className="mt-8 max-w-3xl">
          <ShelfLoader label="Searching the shelves" />
        </div>
      )}
      {results && results.length === 0 && !loading && (
        <p className="mt-8 text-base text-muted">No books found. Try a different spelling.</p>
      )}
      {!active && (
        <p className="mt-8 text-base text-muted">
          Type a title to begin. Or{" "}
          <Link href="/settings#import" className="underline underline-offset-2">
            import from Goodreads
          </Link>
          .
        </p>
      )}
    </div>
  );
}
