export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16" role="status" aria-label="Loading">
      <div className="h-7 w-40 animate-pulse rounded bg-card" />
      <div className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] animate-pulse rounded-md bg-card" />
        ))}
      </div>
    </div>
  );
}
