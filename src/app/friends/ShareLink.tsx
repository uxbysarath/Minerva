"use client";

import { useState } from "react";

export default function ShareLink({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState<string | null>(null);
  const url = () => `${window.location.origin}/u/${username}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setManual(url());
    }
  }

  return (
    <div>
    <button onClick={copy} className="btn-outline">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3a4.500 4.500 0 0 0-6.400-6.400l-1 1" />
        <path d="M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1-1" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied ✓" : "Copy my shelf link"}</span>
    </button>
    {manual && <p className="mt-2 break-all text-base">Copy this link: <strong>{manual}</strong></p>}
    </div>
  );
}
