"use client";

import { useRef, useState } from "react";
import ShareStudio, { type StudioProps } from "@/app/book/[id]/share/ShareStudio";

/** "Share this book" opens a bottom sheet (a centred card on desktop): image, colour, then where to send it. */
export default function ShareSheet(props: StudioProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function show() {
    setOpen(true);
    ref.current?.showModal();
  }
  function close() {
    ref.current?.close();
  }

  return (
    <>
      <button type="button" onClick={show} className="btn mt-6 !px-7">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 15V3M7.500 7.500 12 3l4.500 4.500M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        </svg>
        Share this book
      </button>
      <dialog
        ref={ref}
        aria-label={`Share ${props.title}`}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
        className="m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[2rem] bg-ink p-0 text-white backdrop:bg-black/55 sm:m-auto sm:max-w-md sm:rounded-[2rem]"
      >
        <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-7">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/25" aria-hidden />
          <div className="mb-3 flex items-center justify-between">
            <h2 className="t-display text-2xl">Share</h2>
            <button type="button" onClick={close} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {open && <ShareStudio {...props} />}
        </div>
      </dialog>
    </>
  );
}
