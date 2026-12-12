import Papa from "papaparse";
import type { ImportRow, Status } from "@/lib/types";

const SHELVES: Record<string, Status> = {
  read: "read",
  "currently-reading": "reading",
  "to-read": "want",
};

/** Goodreads wraps ISBNs like ="0123456789" so Excel keeps leading zeros. */
const cleanIsbn = (v?: string) => {
  const s = (v ?? "").replace(/[="\s-]/g, "");
  return /^[0-9]{9}[0-9Xx]$|^[0-9]{13}$/.test(s) ? s.toUpperCase() : null;
};

const int = (v?: string) => {
  const n = parseInt((v ?? "").trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** "2023/05/14" -> "2023-05-14" */
const date = (v?: string) => {
  const m = (v ?? "").trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : null;
};

export function parseGoodreadsCsv(text: string): { rows: ImportRow[]; skipped: number } {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });
  const rows: ImportRow[] = [];
  let skipped = 0;
  for (const r of parsed.data) {
    const status = SHELVES[(r["Exclusive Shelf"] ?? "").trim().toLowerCase()];
    const title = (r["Title"] ?? "").trim();
    if (!status || !title) {
      skipped++;
      continue;
    }
    const authors = [r["Author"], ...(r["Additional Authors"] ?? "").split(",")]
      .map((a) => (a ?? "").trim())
      .filter(Boolean);
    const rating = int(r["My Rating"]);
    rows.push({
      gid: (r["Book Id"] ?? "").trim(),
      title,
      authors,
      isbn: cleanIsbn(r["ISBN13"]) ?? cleanIsbn(r["ISBN"]),
      pages: int(r["Number of Pages"]),
      year: int(r["Original Publication Year"]) ?? int(r["Year Published"]),
      status,
      rating: rating && rating <= 5 ? rating : null,
      finished_at: status === "read" ? date(r["Date Read"]) ?? date(r["Date Added"]) : null,
      note: (r["My Review"] ?? "").replace(/<br\s*\/?>/gi, "\n").trim() || null,
    });
  }
  return { rows, skipped };
}
