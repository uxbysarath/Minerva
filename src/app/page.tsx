import Link from "next/link";
import { getViewer, requireProfile } from "@/lib/auth";
import { isConfigured } from "@/lib/supabase/server";
import Header from "@/components/Header";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import { moveShelf } from "@/app/actions";
import { STATUSES, STATUS_LABEL, type ShelfItem, type Status } from "@/lib/types";

const NEXT: Record<Status, { to: Status; label: string }> = {
  want: { to: "reading", label: "Start reading" },
  reading: { to: "read", label: "Finished" },
  read: { to: "want", label: "Read again" },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ shelf?: string; view?: string }>;
}) {
  if (!isConfigured()) return <Landing />;
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  const { supabase, user } = await requireProfile();
  const { profile } = viewer as { profile: { username: string } };
  const sp = await searchParams;

  const { data } = await supabase
    .from("shelf_items")
    .select("id, status, rating, note, started_at, finished_at, created_at, books(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const items = (data ?? []) as unknown as ShelfItem[];
  const counts = { want: 0, reading: 0, read: 0 } as Record<Status, number>;
  items.forEach((i) => counts[i.status]++);

  const requested = STATUSES.find((s) => s === sp.shelf);
  const shelf: Status = requested ?? (counts.reading ? "reading" : counts.want ? "want" : "read");
  const view = sp.view === "list" ? "list" : "grid";
  const shown = items
    .filter((i) => i.status === shelf)
    .sort((a, b) =>
      shelf === "read"
        ? (b.finished_at ?? "").localeCompare(a.finished_at ?? "")
        : b.created_at.localeCompare(a.created_at),
    );
  const href = (s: Status, v = view) => `/?shelf=${s}${v === "list" ? "&view=list" : ""}`;

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-4xl px-5 pb-20">
        <div className="flex items-end justify-between gap-3 border-b border-line">
          <nav className="flex gap-5 overflow-x-auto" aria-label="Shelves">
            {STATUSES.map((s) => (
              <Link
                key={s}
                href={href(s)}
                aria-current={s === shelf ? "page" : undefined}
                className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-2 text-sm transition ${
                  s === shelf
                    ? "border-accent font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {STATUS_LABEL[s]} <span className="ml-0.5 text-muted">{counts[s]}</span>
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 pb-2 text-xs">
            <Link
              href={href(shelf, "grid")}
              className={view === "grid" ? "btn-quiet !bg-card !text-ink" : "btn-quiet"}
            >
              Grid
            </Link>
            <Link
              href={href(shelf, "list")}
              className={view === "list" ? "btn-quiet !bg-card !text-ink" : "btn-quiet"}
            >
              List
            </Link>
          </div>
        </div>

        {items.length > 0 && counts.read > 0 && (
          <div className="mt-4 flex justify-end">
            <Link href="/suggest" className="btn-outline !py-1.5">
              ✦ Suggest books
            </Link>
          </div>
        )}

        {shown.length === 0 ? (
          <Empty shelf={shelf} total={items.length} />
        ) : view === "grid" ? (
          <ul className="mt-6 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:grid-cols-5">
            {shown.map((i, idx) => (
              <li key={i.id}>
                <Link href={`/book/${i.id}`} className="group block">
                  <Cover
                    url={i.books.cover_url}
                    title={i.books.title}
                    priority={idx < 6}
                    className="transition group-hover:-translate-y-0.5"
                  />
                  <p className="mt-2 line-clamp-2 font-serif text-sm leading-snug">{i.books.title}</p>
                  <div className="mt-1">
                    <Stars value={i.rating} size={12} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {shown.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <Link href={`/book/${i.id}`} className="shrink-0">
                  <Cover url={i.books.cover_url} title={i.books.title} className="w-12" />
                </Link>
                <Link href={`/book/${i.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-serif text-base">{i.books.title}</p>
                  <p className="truncate text-sm text-muted">{i.books.authors.join(", ")}</p>
                  <div className="mt-1">
                    <Stars value={i.rating} size={12} />
                  </div>
                </Link>
                <form action={moveShelf.bind(null, i.id, NEXT[shelf].to)}>
                  <button className="btn-outline !px-3 !py-1.5 text-xs">{NEXT[shelf].label}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

function Empty({ shelf, total }: { shelf: Status; total: number }) {
  return (
    <div className="mt-16 flex flex-col items-center text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={72} height={72} className="opacity-40" />
      <p className="mt-4 font-serif text-xl">
        {total === 0 ? "Your shelves are empty" : `Nothing in “${STATUS_LABEL[shelf]}” yet`}
      </p>
      <p className="mt-1 max-w-xs text-sm text-muted">
        Search for a book and add it in a tap, or bring your Goodreads library over.
      </p>
      <div className="mt-5 flex gap-2">
        <Link href="/add" className="btn">
          Add a book
        </Link>
        {total === 0 && (
          <Link href="/settings#import" className="btn-outline">
            Import from Goodreads
          </Link>
        )}
      </div>
    </div>
  );
}

function Landing() {
  return (
    <>
      <Header signedIn={false} />
      <main className="mx-auto flex max-w-2xl flex-col items-center px-5 pb-24 pt-14 text-center sm:pt-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" width={112} height={112} />
        <h1 className="mt-8 font-serif text-[2rem] leading-tight sm:text-5xl">
          Keep track of the books <br className="hidden sm:block" />
          that keep you company.
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
          Minerva is a quiet place for three shelves: what you want to read, what you&apos;re
          reading, and what you&apos;ve read. Rate what you finish. Share one clean page.
        </p>
        <Link href="/login" className="btn mt-8 !px-6 !py-3 text-base">
          Start your shelves
        </Link>
        <ul className="mt-16 grid w-full gap-6 text-left sm:grid-cols-3">
          {[
            ["Add in seconds", "Search, tap, done. Covers and details are saved for you."],
            ["One public page", "Share your shelves with a single link. Or keep them private."],
            ["Bring your history", "Import your Goodreads export in one step."],
          ].map(([t, d]) => (
            <li key={t}>
              <h2 className="font-serif text-lg">{t}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-16 text-xs text-muted">
          Open source ·{" "}
          <a className="underline underline-offset-2" href="https://github.com/uxbysarath/Minerva">
            GitHub
          </a>
        </p>
      </main>
    </>
  );
}
