import { norm } from "@/lib/types";

export type Suggestion = { title: string; author: string; why: string };

/** Drop anything already on the user's shelves, plus duplicates. Matching is code, not prompt. */
export function filterSuggestions(
  raw: Suggestion[],
  shelved: { title: string; authors: string[] }[],
  limit = 5,
): Suggestion[] {
  const have = new Set<string>();
  const haveTitles = new Set<string>();
  for (const b of shelved) {
    haveTitles.add(norm(b.title));
    have.add(norm(b.title) + "|" + norm(b.authors[0] ?? ""));
  }
  const seen = new Set<string>();
  const out: Suggestion[] = [];
  for (const s of raw) {
    if (!s?.title || typeof s.title !== "string") continue;
    const t = norm(s.title);
    const key = t + "|" + norm(s.author ?? "");
    if (!t || haveTitles.has(t) || have.has(key) || seen.has(t)) continue;
    seen.add(t);
    out.push({
      title: s.title.slice(0, 200),
      author: String(s.author ?? "").slice(0, 120),
      why: String(s.why ?? "").slice(0, 300),
    });
    if (out.length >= limit) break;
  }
  return out;
}
