import Link from "next/link";

const NAV = "text-[13px] font-semibold uppercase tracking-[0.08em] text-white/75 transition hover:text-white";

/** Full-width navy band, big logo, uppercase nav: the same on every signed-in page. */
export default function Header({
  signedIn,
  username,
}: {
  signedIn: boolean;
  username?: string | null;
}) {
  return (
    <header className="bg-ink">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-5 sm:h-24">
        <Link href="/" aria-label="Minerva home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-horizontal-dark.svg"
            alt="Minerva"
            width={168}
            height={45}
            className="h-9 w-auto sm:h-12"
          />
        </Link>
        <nav className="flex items-center gap-3 sm:gap-7">
          {signedIn ? (
            <>
              <Link href="/" className={`${NAV} hidden md:inline`}>
                Shelves
              </Link>
              <Link href="/friends" className={`${NAV} hidden sm:inline`}>
                Friends
              </Link>
              {username && (
                <Link href={`/u/${username}`} className={`${NAV} hidden md:inline`}>
                  Public page
                </Link>
              )}
              <Link href="/settings" className={NAV}>
                Settings
              </Link>
              <Link href="/friends" aria-label="Friends" className="text-white/85 transition hover:text-white sm:hidden">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="9" cy="8" r="3.500" />
                  <path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500" />
                  <circle cx="17.500" cy="9" r="2.500" />
                  <path d="M17.500 14c2.500.2 4 1.800 4.500 4.500" />
                </svg>
              </Link>
              <Link href="/add" aria-label="Search books" className="hidden text-white/80 transition hover:text-white sm:inline">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </Link>
              <Link
                href="/add"
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-accent px-3 py-2 text-[12px] font-bold uppercase tracking-[0.06em] text-ink transition hover:brightness-110 active:scale-[0.98] sm:px-4 sm:py-2.5 sm:text-[13px] sm:tracking-[0.08em]"
              >
                + Add
                <span className="hidden sm:inline">&nbsp;book</span>
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-md bg-accent px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition hover:brightness-110"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
