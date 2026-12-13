/** Saved covers are often the medium/thumbnail size; ask the source for the sharper one. */
export function hires(url: string) {
  if (url.includes("covers.openlibrary.org")) return url.replace(/-M\.jpg/, "-L.jpg");
  // Google serves an "image not available" picture for larger zooms it doesn't have,
  // so keep the size it gave us and only drop the page-curl effect.
  if (url.includes("books.google")) return url.replace(/&edge=curl/, "");
  return url;
}
