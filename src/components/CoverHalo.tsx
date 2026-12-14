/* eslint-disable @next/next/no-img-element -- decorative glow, sized by its parent */
/** A soft glow of the cover's own colours behind it, so the book sits in light, not on a flat page. */
export default function CoverHalo({ url, className = "", children }: { url: string | null; className?: string; children: React.ReactNode }) {
  return (
    <div className={`relative ${className}`}>
      {url && (
        <div aria-hidden className="pointer-events-none absolute -inset-[22%] [mask-image:radial-gradient(closest-side,#000_30%,transparent_100%)]">
          <img src={url} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover opacity-30 blur-2xl saturate-150" />
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
