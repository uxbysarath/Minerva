"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import { addBook } from "@/app/actions";
import type { BookData, Status } from "@/lib/types";
import { STATUSES, STATUS_LABEL } from "@/lib/types";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import { ResultCardsSkeleton } from "@/components/Skeletons";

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
          aria-hidden
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted"
          width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Title, author or ISBN…"
          className="field !rounded-full !border-2 !border-line !bg-white !py-4 !pl-14 !pr-6 !text-xl shadow-[0_10px_30px_-16px_rgba(31,42,68,0.4)] focus:!border-ink"
          aria-label="Search books"
        />
      </div>
      {error && <p className="mt-3 text-base font-medium text-red-800" role="alert">{error}</p>}

      <ul className="mt-8 grid gap-4 md:grid-cols-2" aria-busy={loading}>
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
            <li key={key(b)} className="grid grid-cols-[6.5rem_1fr] gap-x-5 gap-y-4 rounded-3xl border border-line bg-white p-4 sm:grid-cols-[7.5rem_1fr] sm:p-5">
              <a href={href} {...linkProps} className="group block" aria-label={`${b.title}${ext ? " (opens details in a new tab)" : ""}`}>
                <Cover url={b.cover_url} isbn={b.isbn} title={b.title} natural className="w-full" />
              </a>
              <div className="min-w-0 self-center">
                <h2 className="font-serif text-xl leading-snug sm:text-2xl">
                  <a href={href} {...linkProps} className="underline-offset-4 hover:underline">
                    {b.title}
                  </a>
                </h2>
                <p className="mt-1 text-base text-muted">
                  {b.authors.slice(0, 2).join(", ") || "Unknown author"}
                  {b.published_year ? ` · ${b.published_year}` : ""}
                </p>
              </div>
              <div className="col-span-2">
                {done ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-base font-semibold text-ink">
                      <StatusIcon status={done.status} size={22} color={STATUS_COLOR[done.status]} filled />
                      On {STATUS_LABEL[done.status]}
                    </span>
                    <Link href={`/book/${done.id}`} className="inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4">
                      Rate or add a note
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label={`Add ${b.title} to a shelf`}>
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        disabled={pending}
                        onClick={() => add(b, st)}
                        title={`Add to ${STATUS_LABEL[st]}`}
                        className="flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-2xl bg-card px-1.5 py-2 text-ink transition hover:bg-[#d3dff2] active:scale-95 disabled:opacity-60"
                      >
                        <StatusIcon status={st} size={26} color={STATUS_COLOR[st]} />
                        <span className="text-[13px] font-semibold leading-tight">{STATUS_LABEL[st]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {loading && (
        <div className="mt-8" role="status" aria-label="Searching">
          <ResultCardsSkeleton />
        </div>
      )}
      {results && results.length === 0 && !loading && (
        <p className="mt-8 text-base text-muted">No books found. Try a different spelling.</p>
      )}
      {!active && (
        <div className="mt-10">
          <p className="t-eyebrow">Try one</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Dune", "Piranesi", "Atomic Habits", "Klara and the Sun", "Pride and Prejudice"].map((t) => (
              <button key={t} type="button" onClick={() => setQ(t)} className="chip">
                {t}
              </button>
            ))}
          </div>
          <p className="mt-8 text-base text-muted">
            Coming from Goodreads?{" "}
            <Link href="/settings#import" className="font-semibold text-ink underline underline-offset-4">
              Import your library
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
