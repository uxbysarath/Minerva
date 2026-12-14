"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DesktopNav, MobileTabs } from "@/components/HeaderNav";

const HIDDEN = ["/login", "/onboarding"];

/**
 * One navigation for the whole site, mounted in the root layout so it never disappears
 * while a page loads. A floating pill on top; on phones the tabs float at the bottom too.
 */
export default function SiteNav({ initialUsername }: { initialUsername: string | null }) {
  const path = usePathname() ?? "/";
  const [username, setUsername] = useState(initialUsername);
  const prev = useRef(path);

  // Layouts persist across soft navigations, so re-check who is signed in after the auth pages.
  useEffect(() => {
    const was = prev.current;
    prev.current = path;
    if (!HIDDEN.some((h) => was.startsWith(h)) && was !== "/settings") return;
    fetch("/api/viewer", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { username: string | null }) => setUsername(j.username))
      .catch(() => {});
  }, [path]);

  if (HIDDEN.some((h) => path.startsWith(h))) return null;
  const out = path.startsWith("/u/") ? "Make your own" : "Sign in";

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-5 pt-3">
        <div className="pointer-events-auto flex h-14 w-full items-center justify-between gap-4 rounded-full border border-line bg-white/80 pl-5 pr-2 shadow-[0_12px_32px_-16px_rgba(31,42,68,0.35)] backdrop-blur-xl">
          <Link href="/" aria-label="Minerva home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-horizontal.svg" alt="Minerva" width={168} height={45} className="h-8 w-auto" />
          </Link>
          {username ? (
            <DesktopNav username={username} />
          ) : (
            <Link href="/login" className="btn !min-h-10 !px-5 !py-2 !text-[15px]">
              {out}
            </Link>
          )}
        </div>
        </div>
      </header>
      {username && <MobileTabs username={username} />}
    </>
  );
}
