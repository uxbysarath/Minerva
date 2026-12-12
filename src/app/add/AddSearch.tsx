"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import { addBook } from "@/app/actions";
import type { BookData, Status } from "@/lib/types";
import { STATUSES, STATUS_LABEL } from "@/lib/types";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";

const key = (b: BookData) => `${b.source}:${b.source_id}`;

export default function AddSearch() {
  const [q, setQ] = useState("");
  const [settled, setSettled] = useState<{ term: string; results: BookData[] } | null>(null);
  const [added, setAdded] = useState<Record<string, Status>>({});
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
      if (res.ok) setAdded((a) => ({ ...a, [key(book)]: status }));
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
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
        {results?.map((b) => {
          const done = added[key(b)];
          return (
            <li key={key(b)} className="flex gap-5 border-b border-line py-5">
              <Cover url={b.cover_url} title={b.title} className="w-24 shrink-0 sm:w-28" />
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="font-serif text-xl leading-snug">{b.title}</h2>
                <p className="truncate text-sm text-muted">
                  {b.authors.join(", ") || "Unknown author"}
                  {b.published_year ? ` · ${b.published_year}` : ""}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                  {done ? (
                    <span className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: STATUS_COLOR[done] }}>
                      <StatusIcon status={done} size={22} filled />
                      Added to {STATUS_LABEL[done]}
                    </span>
                  ) : (
                    <div className="flex gap-2" role="group" aria-label="Add to shelf">
                      {STATUSES.map((st) => (
                        <button
                          key={st}
                          disabled={pending}
                          onClick={() => add(b, st)}
                          title={`Add to ${STATUS_LABEL[st]}`}
                          aria-label={`Add to ${STATUS_LABEL[st]}`}
                          className="group/s flex w-[4.25rem] flex-col items-center gap-1 rounded-xl border border-line bg-white/70 px-1 py-2.5 text-muted transition hover:border-transparent hover:bg-card hover:text-ink active:scale-95"
                        >
                          <StatusIcon status={st} size={26} />
                          <span className="text-[11px] font-medium leading-none">{STATUS_LABEL[st]}</span>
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

      {loading && <p className="mt-8 text-sm text-muted">Searching…</p>}
      {results && results.length === 0 && !loading && (
        <p className="mt-8 text-sm text-muted">No books found. Try a different spelling.</p>
      )}
      {!active && (
        <p className="mt-8 text-sm text-muted">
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
