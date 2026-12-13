import Link from "next/link";

/** Header for pages anyone can open, signed in or not. */
export default function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Minerva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-horizontal.svg" alt="Minerva" width={168} height={45} className="h-9 w-auto" />
        </Link>
        <Link href="/login" className="btn !min-h-10 !px-5 !py-2 !text-[15px]">
          Make your own
        </Link>
      </div>
    </header>
  );
}
