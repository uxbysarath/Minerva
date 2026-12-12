/** A tiny bookshelf scene: spines slide in along a ledge while we wait. */
const SPINES = [
  { h: 96, w: 22, c: "#1f2a44" },
  { h: 118, w: 28, c: "#b26a00" },
  { h: 84, w: 20, c: "#2f5d50" },
  { h: 126, w: 30, c: "#7a3b2e" },
  { h: 104, w: 24, c: "#4a3f6b" },
  { h: 90, w: 22, c: "#3b5b7a" },
  { h: 122, w: 28, c: "#6b2f45" },
  { h: 100, w: 24, c: "#22794a" },
];

export default function ShelfLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="py-10">
      <div className="overflow-hidden rounded-xl bg-card/60 px-6 pb-0 pt-8">
        <div className="flex items-end gap-2.5">
          {SPINES.map((s, i) => (
            <span
              key={i}
              className="book-slide book relative block shrink-0"
              style={{
                height: s.h,
                width: s.w,
                background: s.c,
                animationDelay: `${i * 0.14}s`,
              }}
            />
          ))}
        </div>
        <div className="ledge !mx-[-1.5rem]" />
      </div>
      <p className="mt-4 text-base font-medium text-ink">{label}…</p>
    </div>
  );
}
