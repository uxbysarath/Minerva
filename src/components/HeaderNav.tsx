"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type IconName = "shelves" | "search" | "people" | "user" | "gear" | "plus";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const p = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "shelves":
      return (
        <svg {...p}>
          <rect x="4" y="4" width="4.500" height="14" rx="1" />
          <rect x="10" y="6" width="4.500" height="12" rx="1" />
          <path d="m16.500 6.500 3.800-1 2.500 12.500-3.800 1z" transform="translate(-2 0)" />
          <path d="M2.500 21h19" />
        </svg>
      );
    case "search":
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.500-3.500" />
        </svg>
      );
    case "people":
      return (
        <svg {...p}>
          <circle cx="9" cy="8" r="3.500" />
          <path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500" />
          <circle cx="17.500" cy="9" r="2.500" />
          <path d="M17.500 14c2.500.2 4 1.800 4.500 4.500" />
        </svg>
      );
    case "user":
      return (
        <svg {...p}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.500 21c.7-4 3.600-6 7.500-6s6.800 2 7.500 6" />
        </svg>
      );
    case "gear":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.100a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.100a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.800.3h0a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500h0a1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800v0a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z" />
        </svg>
      );
    case "plus":
      return (
        <svg {...p} strokeWidth={2.600}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
  }
}

function useActive(username?: string | null) {
  const path = usePathname() ?? "/";
  return {
    shelves: path === "/" || path.startsWith("/book"),
    friends: path.startsWith("/friends"),
    add: path.startsWith("/add"),
    profile: !!username && path === `/u/${username}`,
    settings: path.startsWith("/settings"),
  };
}

/** Desktop: slim pill links, a search pill and the Add button. Hidden below md. */
export function DesktopNav({ username }: { username?: string | null }) {
  const a = useActive(username);
  const link = (on: boolean) =>
    `inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[15px] font-medium transition ${
      on ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;
  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
      <Link href="/" className={link(a.shelves)} aria-current={a.shelves ? "page" : undefined}>
        <Icon name="shelves" size={20} /> Shelves
      </Link>
      <Link href="/friends" className={link(a.friends)} aria-current={a.friends ? "page" : undefined}>
        <Icon name="people" size={20} /> Friends
      </Link>
      {username && (
        <Link href={`/u/${username}`} className={link(a.profile)} aria-current={a.profile ? "page" : undefined}>
          <Icon name="user" size={20} /> Profile
        </Link>
      )}
      <Link href="/settings" className={link(a.settings)} aria-current={a.settings ? "page" : undefined}>
        <Icon name="gear" size={20} /> Settings
      </Link>
      <Link
        href="/add"
        className="ml-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-bold text-ink transition hover:brightness-110 active:scale-[0.98]"
      >
        <Icon name="plus" size={18} /> Add book
      </Link>
    </nav>
  );
}

/** Phones: a floating glass pill pinned above the bottom edge; the current page sits in a darker capsule. */
export function MobileTabs({ username }: { username?: string | null }) {
  const a = useActive(username);
  const item = (on: boolean) =>
    `flex min-h-[3.75rem] flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] font-semibold transition active:scale-95 ${
      on ? "bg-black/35 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]" : "text-white/70 hover:text-white"
    }`;
  return (
    <nav
      aria-label="Main"
      className="mobile-tabbar fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto grid max-w-md grid-cols-5 gap-1 rounded-full border border-white/15 bg-ink/92 p-1.5 shadow-[0_18px_40px_-12px_rgba(31,42,68,0.7)] backdrop-blur-xl md:hidden"
    >
      <Link href="/" className={item(a.shelves)} aria-current={a.shelves ? "page" : undefined}>
        <Icon name="shelves" size={24} />
        Shelves
      </Link>
      <Link href="/friends" className={item(a.friends)} aria-current={a.friends ? "page" : undefined}>
        <Icon name="people" size={24} />
        Friends
      </Link>
      <Link href="/add" className={item(a.add)} aria-current={a.add ? "page" : undefined}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-ink">
          <Icon name="plus" size={18} />
        </span>
        Add
      </Link>
      {username ? (
        <Link href={`/u/${username}`} className={item(a.profile)} aria-current={a.profile ? "page" : undefined}>
          <Icon name="user" size={24} />
          Profile
        </Link>
      ) : (
        <span />
      )}
      <Link href="/settings" className={item(a.settings)} aria-current={a.settings ? "page" : undefined}>
        <Icon name="gear" size={24} />
        Settings
      </Link>
    </nav>
  );
}
