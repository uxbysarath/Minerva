import Link from "next/link";

/** Header for pages anyone can open, signed in or not. */
export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 bg-ink shadow-[0_1px_0_rgba(255,255,255,0.08),0_6px_18px_-12px_rgba(0,0,0,0.5)]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Minerva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-horizontal-dark.svg" alt="Minerva" width={168} height={45} className="h-9 w-auto" />
        </Link>
        <Link
          href="/login"
          className="inline-flex min-h-10 items-center rounded-full bg-accent px-5 text-[15px] font-bold text-ink transition hover:brightness-110"
        >
          Make your own
        </Link>
      </div>
    </header>
  );
}
