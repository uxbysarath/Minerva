import { bookLinkGroups, hasAffiliate } from "@/lib/bookLinks";
import type { BookData } from "@/lib/types";

const ICON = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function GroupIcon({ id }: { id: string }) {
  const p = { width: 22, height: 22, viewBox: "0 0 24 24", "aria-hidden": true, ...ICON };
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

/** "Find this book" — outbound search links, grouped by what you want to do. */
export default function BookLinks({ book, dark = false }: { book: BookData; dark?: boolean }) {
  const groups = bookLinkGroups(book);
  return (
    <section aria-labelledby="find-book">
      <h2 id="find-book" className="font-serif text-xl sm:text-2xl">
        Find this book
      </h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-3">
        {groups.map((g) => (
          <div key={g.id}>
            <p className={`flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] ${dark ? "text-white/70" : "text-muted"}`}>
              <GroupIcon id={g.id} />
              {g.label}
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {g.links.map((l) => (
                <li key={l.name}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${l.name} (opens in a new tab)`}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 text-base font-semibold transition ${
                      dark
                        ? "border-white/25 text-white hover:border-white hover:bg-white/10"
                        : "border-ink/15 bg-white hover:border-ink"
                    }`}
                  >
                    {l.name}
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden {...ICON} strokeWidth={2.4}>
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
        <p className={`mt-4 text-sm ${dark ? "text-white/70" : "text-muted"}`}>
          Some links are affiliate links: Minerva may earn a small commission if you buy, at no cost to you. As an Amazon Associate, Minerva earns from qualifying purchases.
        </p>
      )}
    </section>
  );
}
