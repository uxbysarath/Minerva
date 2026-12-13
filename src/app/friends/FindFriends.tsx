"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";


type Found = { username: string; display_name: string | null; following: boolean };

export default function FindFriends() {
  const [q, setQ] = useState("");
  const [settled, setSettled] = useState<{ term: string; people: Found[] } | null>(null);

  const term = q.trim().toLowerCase();
  const active = term.length >= 2;
  const loading = active && settled?.term !== term;
  const people = active && settled?.term === term ? settled.people : null;

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/people?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const json = await res.json();
        setSettled({ term, people: json.people ?? [] });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSettled({ term, people: [] });
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  return (
    <div>
      <div className="relative max-w-3xl">
        <svg
          className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted"
          width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find a friend by username"
          aria-label="Find a friend by username"
          autoComplete="off"
          className="field !rounded-2xl !border-2 !border-ink/15 !bg-white !py-4 !pl-14 !pr-5 !text-xl shadow-[0_6px_24px_-12px_rgba(31,42,68,0.35)] focus:!border-accent"
        />
      </div>

      {loading && (
        <div className="mt-6 max-w-3xl space-y-3" role="status" aria-label="Looking for readers" aria-hidden={false}>
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-20 !rounded-2xl" />
          ))}
        </div>
      )}

      {people && people.length > 0 && (
        <ul className="mt-6 max-w-3xl divide-y divide-line rounded-2xl border border-line bg-white/70">
          {people.map((p) => (
            <li key={p.username} className="flex flex-wrap items-center gap-4 p-4">
              <Link href={`/u/${p.username}`} className="flex min-w-0 flex-1 items-center gap-4">
                <Avatar name={p.display_name || p.username} />
                <span className="min-w-0">
                  <span className="block truncate font-serif text-xl">{p.display_name || p.username}</span>
                  <span className="block text-base text-muted">@{p.username}</span>
                </span>
              </Link>
              <FollowButton username={p.username} initialFollowing={p.following} />
            </li>
          ))}
        </ul>
      )}

      {people && people.length === 0 && (
        <p className="mt-6 max-w-3xl text-base text-muted">
          No public shelves match “{q.trim()}”. Ask your friend for their Minerva link, or check the spelling of their username.
        </p>
      )}
    </div>
  );
}
