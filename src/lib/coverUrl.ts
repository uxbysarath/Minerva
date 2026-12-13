/** Saved covers are often the medium/thumbnail size; ask the source for the sharper one. */
export function hires(url: string) {
  if (url.includes("covers.openlibrary.org")) return url.replace(/-M\.jpg/, "-L.jpg");
  // Google serves an "image not available" picture for larger zooms it doesn't have,
  // so keep the size it gave us and only drop the page-curl effect.
  if (url.includes("books.google")) return url.replace(/&edge=curl/, "");
  return url;
}

type Dim = { w: number; h: number };
const loadDim = (u: string) =>
  new Promise<Dim | null>((res) => {
    const im = new Image();
    im.referrerPolicy = "no-referrer";
    im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight });
    im.onerror = () => res(null);
    im.src = u;
  });

const resolved = new Map<string, Promise<string | null>>();

/**
 * Find a sharper copy of a cover at about the width it will be shown (browser only).
 * Returns it only when it is clearly larger and the same shape as the saved cover, which
 * rejects "image not available" placeholders. Results are remembered for the session.
 */
export function resolveCover(url: string, isbn: string | null, width: number): Promise<string | null> {
  const key = `${url}|${isbn ?? ""}|${width}`;
  const hit = resolved.get(key);
  if (hit) return hit;
  const clean = (isbn ?? "").replace(/[^0-9Xx]/g, "");
  const tries: string[] = [];
  if (url.includes("books.google")) {
    tries.push(`${hires(url).replace(/&zoom=\d/, "").replace(/&fife=[^&]*/, "")}&fife=w${width}`);
    if (clean.length >= 10) tries.push(`https://covers.openlibrary.org/b/isbn/${clean}-L.jpg?default=false`);
  } else if (clean.length >= 10) {
    tries.push(`https://covers.openlibrary.org/b/isbn/${clean}-L.jpg?default=false`);
  }
  const p = (async () => {
    if (!tries.length) return null;
    const base = await loadDim(hires(url));
    if (!base) return null;
    const ratio = base.w / base.h;
    for (const t of tries) {
      const d = await loadDim(t);
      if (d && d.w > base.w * 1.3 && Math.abs(d.w / d.h - ratio) / ratio < 0.15) return t;
    }
    return null;
  })();
  resolved.set(key, p);
  return p;
}
