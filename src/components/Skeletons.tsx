/** Shimmering placeholders shaped like the content that is about to appear. */
export function CoverGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="skeleton aspect-[2/3] w-full !rounded-md" />
          <div className="skeleton mt-3.5 h-4 w-4/5" />
          <div className="skeleton mt-2 h-3.5 w-1/2" />
        </li>
      ))}
    </ul>
  );
}

export function ResultCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="grid grid-cols-[6.5rem_1fr] gap-x-5 gap-y-4 rounded-3xl border border-line bg-white p-4 sm:grid-cols-[7.5rem_1fr] sm:p-5">
          <div className="skeleton aspect-[2/3] w-full !rounded-md" />
          <div className="self-center">
            <div className="skeleton h-6 w-4/5" />
            <div className="skeleton mt-3 h-4 w-1/2" />
          </div>
          <div className="skeleton col-span-2 h-[4.25rem] !rounded-2xl" />
        </li>
      ))}
    </ul>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:pt-12">
      <div className="skeleton h-12 w-56 !rounded-xl sm:h-16 sm:w-72" />
      <div className="skeleton mt-4 h-5 w-40" />
      <div className="mt-6 flex gap-2">
        <div className="skeleton h-11 w-32 !rounded-full" />
        <div className="skeleton h-11 w-28 !rounded-full" />
        <div className="skeleton h-11 w-20 !rounded-full" />
      </div>
      <div className="mt-8">
        <CoverGridSkeleton />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
