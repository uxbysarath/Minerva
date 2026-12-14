import { bookLinkGroups, hasAffiliate } from "@/lib/bookLinks";
import type { BookData } from "@/lib/types";

const ICON = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function GroupIcon({ id }: { id: string }) {
  const p = { width: 20, height: 20, viewBox: "0 0 24 24", "aria-hidden": true, ...ICON };
  if (id === "buy")
    return (
      <svg {...p}>
        <path d="M6 7h12l-1 12H7L6 7z" />
        <path d="M9 7V6a3 3 0 0 1 6 0v1" />
      </svg>
    );
  if (id === "borrow")
    return (
      <svg {...p}>
        <path d="M3 10l9-6 9 6M5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 20h18" />
      </svg>
    );
  return (
    <svg {...p}>
      <path d="M12 3.500l2.200 5.300 5.800.5-4.400 3.800 1.400 5.600L12 15.700 7 18.700l1.400-5.600L4 9.300l5.800-.5z" />
    </svg>
  );
}

/** "Find this book": each outbound link is a card with the shop's own logo. */
export default function BookLinks({ book, dark = false, narrow = false }: { book: BookData; dark?: boolean; narrow?: boolean }) {
  const groups = bookLinkGroups(book);
  const muted = dark ? "text-white/70" : "text-muted";
  return (
    <section aria-labelledby="find-book">
      <h2 id="find-book" className="t-display text-3xl sm:text-4xl">
        Find this book
      </h2>
      <div className="mt-7 space-y-8">
        {groups.map((g) => (
          <div key={g.id}>
            <p className={`flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] ${muted}`}>
              <GroupIcon id={g.id} />
              {g.label}
            </p>
            <ul className={`mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 ${narrow ? "lg:grid-cols-1" : ""}`}>
              {g.links.map((l) => (
                <li key={l.name}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${l.name}: ${l.note} (opens in a new tab)`}
                    className={`lift group flex min-h-[3.75rem] cursor-pointer items-center gap-2.5 rounded-2xl border p-2 pr-2.5 transition sm:gap-3 sm:p-2.5 sm:pr-3 ${
                      dark
                        ? "border-white/20 hover:border-white/60 hover:bg-white/5"
                        : "border-line bg-white hover:border-ink/60 hover:shadow-[0_10px_24px_-14px_rgba(31,42,68,0.35)]"
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-white p-1.5 sm:h-10 sm:w-10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.logo} alt="" width={32} height={32} className="h-full w-full object-contain" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-[15px] font-semibold leading-tight sm:text-base">{l.name}</span>
                      <span className={`hidden text-[13px] sm:block ${muted}`}>{l.note}</span>
                    </span>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      aria-hidden
                      {...ICON}
                      strokeWidth={2.4}
                      className={`hidden shrink-0 transition sm:block group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${muted}`}
                    >
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {hasAffiliate() && (
        <p className={`mt-5 text-sm ${muted}`}>
          Some links are affiliate links: Minerva may earn a small commission if you buy, at no cost to you. As an Amazon
          Associate, Minerva earns from qualifying purchases.
        </p>
      )}
    </section>
  );
}
