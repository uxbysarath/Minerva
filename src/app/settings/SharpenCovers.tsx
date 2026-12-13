"use client";

import { useState } from "react";
import { sharpenCovers } from "@/app/actions";

export default function SharpenCovers() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMsg("Checking your covers…");
    try {
      let left = 1;
      let total = 0;
      while (left > 0) {
        const r = await sharpenCovers();
        left = r.remaining;
        total = r.total;
        setMsg(left > 0 ? `Sharpening… ${total - left} of ${total}` : "");
      }
      setMsg(total ? `Done. Your ${total} books now use their sharpest covers.` : "No books yet.");
    } catch {
      setMsg("Something went wrong. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button type="button" onClick={run} disabled={busy} className="btn-outline">
        {busy ? "Working…" : "Sharpen my covers"}
      </button>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-base text-muted">
        {msg}
      </p>
    </div>
  );
}
