import Link from "next/link";
import { DesktopNav, MobileTabs } from "@/components/HeaderNav";

/** Quiet paper-coloured bar; on phones navigation lives in the floating bottom pill. */
export default function Header({
  signedIn,
  username,
}: {
  signedIn: boolean;
  username?: string | null;
}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
          <Link href="/" aria-label="Minerva home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-horizontal.svg" alt="Minerva" width={168} height={45} className="h-9 w-auto" />
          </Link>
          {signedIn ? (
            <DesktopNav username={username} />
          ) : (
            <Link href="/login" className="btn !min-h-10 !px-5 !py-2 !text-[15px]">
              Sign in
            </Link>
          )}
        </div>
      </header>
      {signedIn && <MobileTabs username={username} />}
    </>
  );
}
