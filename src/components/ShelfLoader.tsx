/** The loading scene lives in the same bookcase as your shelves: spines slide along the plank. */
const SPINES = [
  { h: 112, w: 26, c: "#1f2a44" },
  { h: 136, w: 32, c: "#b26a00" },
  { h: 98, w: 24, c: "#2f5d50" },
  { h: 146, w: 34, c: "#7a3b2e" },
  { h: 120, w: 28, c: "#4a3f6b" },
  { h: 104, w: 24, c: "#3b5b7a" },
  { h: 140, w: 32, c: "#6b2f45" },
  { h: 116, w: 28, c: "#22794a" },
  { h: 100, w: 24, c: "#8f5d0c" },
  { h: 130, w: 30, c: "#2a4a6b" },
];

export default function ShelfLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <div className="bookcase overflow-hidden !pb-3">
        <div className="flex items-end gap-3 overflow-hidden px-2">
          {SPINES.map((s, i) => (
            <span
              key={i}
              className="book-slide book relative block shrink-0"
              style={{ height: s.h, width: s.w, background: s.c, animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </div>
        <div className="ledge !mx-[-1.5rem]" />
      </div>
      <p className="mt-5 text-lg font-medium text-ink">{label}…</p>
    </div>
  );
}
