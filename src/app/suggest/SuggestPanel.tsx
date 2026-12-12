"use client";

import { useState, useTransition } from "react";
import { addBook } from "@/app/actions";
import type { BookData } from "@/lib/types";
import type { Suggestion } from "@/lib/suggest";

export default function SuggestPanel() {
  const [items, setItems] = useState<Suggestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [, start] = useTransition();

  async function suggest() {
    setLoading(true);
    setError(null);
    setItems(null);
    setAdded({});
    try {
      const res = await fetch("/api/suggest", { method: "POST" });
      const json = await res.json();
      if (!res.ok) setError(json.error ?? "Something went wrong.");
      else setItems(json.suggestions);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function add(s: Suggestion) {
    setBusy(s.title);
    start(async () => {
      try {
        // Find real book data so the shelf gets a cover and a stable ID.
        const q = `${s.title} ${s.author}`;
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const { results } = (await res.json()) as { results: BookData[] };
        const book: BookData = results?.[0] ?? {
          source: "google",
          source_id: `suggest-${s.title}-${s.author}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 120),
          title: s.title,
          authors: s.author ? [s.author] : [],
          cover_url: null,
          isbn: null,
          page_count: null,
          published_year: null,
        };
        const r = await addBook(book, "want");
        if (r.ok) setAdded((a) => ({ ...a, [s.title]: true }));
        else setError(r.error);
      } finally {
        setBusy(null);
      }
    });
  }

  return (
    <div className="mt-6">
      <button onClick={suggest} disabled={loading} className="btn">
        {loading ? "Thinking…" : items ? "Suggest again" : "✦ Suggest books"}
      </button>
      {error && <p className="mt-4 rounded-xl bg-card px-4 py-3 text-sm">{error}</p>}
      {items && items.length === 0 && (
        <p className="mt-6 text-sm text-muted">Nothing new this time. Try again.</p>
      )}
      <ul className="mt-6 divide-y divide-line">
        {items?.map((s) => (
          <li key={s.title} className="py-5">
            <h2 className="font-serif text-xl leading-snug">{s.title}</h2>
            <p className="text-sm text-muted">{s.author}</p>
            <p className="mt-2 text-sm leading-relaxed">{s.why}</p>
            <div className="mt-3">
              {added[s.title] ? (
                <span className="text-sm text-accent-ink">✓ Added to Want to read</span>
              ) : (
                <button onClick={() => add(s)} disabled={busy === s.title} className="btn-outline !py-1.5">
                  {busy === s.title ? "Adding…" : "Add to Want to read"}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
