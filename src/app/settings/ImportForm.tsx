"use client";

import { useState } from "react";
import { importBatch } from "@/app/actions";
import { parseGoodreadsCsv } from "@/lib/goodreads";
import type { ImportResult } from "@/lib/types";

const BATCH = 100;

export default function ImportForm() {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const { rows, skipped } = parseGoodreadsCsv(await file.text());
      if (rows.length === 0) {
        setError("No books found. Is this the Goodreads library export CSV?");
        return;
      }
      const total: ImportResult = { imported: 0, skipped, failed: 0 };
      setProgress({ done: 0, total: rows.length });
      for (let i = 0; i < rows.length; i += BATCH) {
        const chunk = rows.slice(i, i + BATCH);
        try {
          const r = await importBatch(chunk);
          total.imported += r.imported;
          total.skipped += r.skipped;
          total.failed += r.failed;
        } catch {
          total.failed += chunk.length;
        }
        setProgress({ done: Math.min(i + BATCH, rows.length), total: rows.length });
      }
      setResult(total);
    } catch {
      setError("Couldn't read that file.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <div className="mt-4">
      <label className={`btn-outline cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}>
        {busy ? "Importing…" : "Choose CSV file"}
        <input type="file" accept=".csv,text/csv" onChange={onFile} className="sr-only" disabled={busy} />
      </label>
      {progress && (
        <div className="mt-4" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total}>
          <div className="h-1.5 overflow-hidden rounded-full bg-card">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(progress.done / progress.total) * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted">
            {progress.done} of {progress.total}
          </p>
        </div>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {result && (
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center" aria-live="polite">
          {(
            [
              ["Imported", result.imported],
              ["Skipped", result.skipped],
              ["Failed", result.failed],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-card py-3">
              <dd className="font-serif text-2xl">{v}</dd>
              <dt className="text-xs text-muted">{k}</dt>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
