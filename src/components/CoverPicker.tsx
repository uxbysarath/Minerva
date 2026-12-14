"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getCoverChoices, setCover } from "@/app/actions";
import type { CoverChoice } from "@/lib/coverOptions";

/** "Change cover": every cover found for this book (other editions of it), with its size, largest first. */
export default function CoverPicker({ id, title, current }: { id: string; title: string; current: string | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [choices, setChoices] = useState<CoverChoice[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);

  async function show() {
    setError(false);
    ref.current?.showModal();
    if (!choices) setChoices(await getCoverChoices(id).catch(() => []));
  }
  async function pick(url: string) {
    setBusy(url);
    setError(false);
    const r = await setCover(id, url).catch(() => ({ ok: false as const }));
    setBusy(null);
    if (r.ok) {
      ref.current?.close();
      router.refresh();
    } else setError(true);
  }
  const clean = (u: string | null) => (u ?? "").replace(/&edge=curl/, "");

  return (
    <>
      <button type="button" onClick={show} className="btn-quiet mt-6 bg-white/60 backdrop-blur">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="1.8" />
          <path d="m21 15-5-5L5 21" />
        </svg>
        Change cover
      </button>
      <dialog
        ref={ref}
        aria-label={`Choose a cover for ${title}`}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[2rem] bg-paper p-0 text-ink backdrop:bg-black/50 sm:m-auto sm:max-w-xl sm:rounded-[2rem]"
      >
        <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-7">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/20" aria-hidden />
          <div className="mb-1 flex items-center justify-between">
            <h2 className="t-display text-2xl">Choose a cover</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full bg-card transition hover:bg-[#d3dff2]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <p className="mb-4 text-base text-muted">Other editions of this book, largest first.</p>
          {choices === null ? (
            <ul className="grid grid-cols-3 gap-3" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <li key={i} className="skeleton aspect-[2/3] rounded-md" />
              ))}
            </ul>
          ) : choices.length === 0 ? (
            <p className="rounded-2xl bg-card px-4 py-6 text-center text-base">No other covers found for this book.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {choices.map((c) => {
                const isCurrent = clean(current) === c.url;
                return (
                  <li key={c.url}>
                    <button
                      type="button"
                      onClick={() => pick(c.url)}
                      disabled={busy !== null || isCurrent}
                      aria-label={`${c.w} by ${c.h} pixel cover${isCurrent ? ", current" : ""}`}
                      className="group block w-full text-left disabled:opacity-60"
                    >
                      <span className={`block overflow-hidden rounded-md bg-card ring-2 transition ${isCurrent ? "ring-ink" : "ring-transparent group-hover:ring-accent"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="aspect-[2/3] w-full object-cover" />
                      </span>
                      <span className="mt-1.5 block text-center text-[13px] font-semibold text-muted">
                        {busy === c.url ? "Saving…" : isCurrent ? "Current" : `${c.w}×${c.h}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p role="alert" className="mt-4 min-h-6 text-base text-red-700">
            {error ? "Could not use that cover. Try another." : ""}
          </p>
        </div>
      </dialog>
    </>
  );
}
