import Link from "next/link";

export default function Header({
  signedIn,
  username,
}: {
  signedIn: boolean;
  username?: string | null;
}) {
  return (
    <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4">
      <Link href="/" aria-label="Minerva home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-horizontal.svg"
          alt="Minerva"
          width={105}
          height={28}
          className="h-7 w-auto"
        />
      </Link>
      <nav className="flex items-center gap-1">
        {signedIn ? (
          <>
            <Link href="/add" className="btn">
              + Add book
            </Link>
            {username && (
              <Link href={`/u/${username}`} className="btn-quiet hidden sm:inline-flex">
                Public page
              </Link>
            )}
            <Link href="/settings" className="btn-quiet">
              Settings
            </Link>
          </>
        ) : (
          <Link href="/login" className="btn">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
