"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Cover from "@/components/Cover";
import { addBook } from "@/app/actions";
import type { BookData, Status } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";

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
    <div className="mt-5">
      <input
        autoFocus
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by title, author or ISBN"
        className="field"
        aria-label="Search books"
      />
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <ul className="mt-5 divide-y divide-line">
        {results?.map((b) => {
          const done = added[key(b)];
          return (
            <li key={key(b)} className="flex gap-4 py-4">
              <Cover url={b.cover_url} title={b.title} small className="w-16 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="font-serif text-lg leading-snug">{b.title}</h2>
                <p className="truncate text-sm text-muted">
                  {b.authors.join(", ") || "Unknown author"}
                  {b.published_year ? ` · ${b.published_year}` : ""}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                  {done ? (
                    <span className="text-sm text-accent-ink">
                      ✓ Added to {STATUS_LABEL[done]}
                    </span>
                  ) : (
                    <>
                      <button disabled={pending} onClick={() => add(b, "want")} className="btn !px-3.5 !py-1.5">
                        + Want to read
                      </button>
                      <button disabled={pending} onClick={() => add(b, "reading")} className="btn-quiet">
                        Reading
                      </button>
                      <button disabled={pending} onClick={() => add(b, "read")} className="btn-quiet">
                        Read
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {loading && <p className="mt-8 text-center text-sm text-muted">Searching…</p>}
      {results && results.length === 0 && !loading && (
        <p className="mt-8 text-center text-sm text-muted">No books found. Try a different spelling.</p>
      )}
      {!active && (
        <p className="mt-8 text-center text-sm text-muted">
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
