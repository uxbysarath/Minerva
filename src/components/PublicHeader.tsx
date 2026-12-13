import Link from "next/link";

/** Header for pages anyone can open, signed in or not. */
export default function PublicHeader() {
  return (
    <header className="bg-ink">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-5 sm:h-24">
        <Link href="/" aria-label="Minerva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-horizontal-dark.svg" alt="Minerva" width={168} height={45} className="h-9 w-auto sm:h-12" />
        </Link>
        <Link
          href="/login"
          className="inline-flex items-center rounded-md bg-accent px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition hover:brightness-110"
        >
          Make your own
        </Link>
      </div>
    </header>
  );
}
