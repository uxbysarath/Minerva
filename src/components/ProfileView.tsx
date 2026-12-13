import Link from "next/link";
import Avatar from "@/components/Avatar";
import PublicHeader from "@/components/PublicHeader";
import ShelfGrid from "@/components/ShelfGrid";
import StatusIcon, { STATUS_COLOR } from "@/components/StatusIcon";
import { ProfileFollow } from "@/components/FollowButton";
import { STATUS_LABEL, type ShelfItem, type Status } from "@/lib/types";

/** The public shelf page: who, a three-number summary, then the books. */
export default function ProfileView({
  profile,
  items,
}: {
  profile: { username: string; display_name: string | null };
  items: ShelfItem[];
}) {
  const name = profile.display_name || `@${profile.username}`;
  const by = (s: Status) => items.filter((i) => i.status === s);
  const reading = by("reading");
  const want = by("want");
  const read = by("read").sort((a, b) => (b.finished_at ?? "").localeCompare(a.finished_at ?? ""));
  const stats: { s: Status; n: number }[] = [
    { s: "read", n: read.length },
    { s: "reading", n: reading.length },
    { s: "want", n: want.length },
  ];

  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-5 pb-28">
        <section className="flex flex-col gap-6 pb-4 pt-10 sm:grid sm:grid-cols-[1fr_auto] sm:gap-x-8 sm:gap-y-5 sm:pt-16">
          <div className="flex min-w-0 items-center gap-5">
            <Avatar name={name} size={84} />
            <div className="min-w-0">
              <p className="t-eyebrow">Bookshelf</p>
              <h1 className="t-display mt-1 break-words text-[2.4rem] sm:text-6xl">{name}</h1>
              <p className="mt-1 text-lg text-muted">@{profile.username}</p>
            </div>
          </div>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 sm:col-start-1">
            {stats.map(({ s, n }) => (
              <div key={s} className="flex items-center gap-2">
                <StatusIcon status={s} size={20} color={STATUS_COLOR[s]} />
                <dd className="text-lg font-bold tabular-nums">{n}</dd>
                <dt className="text-base text-muted">{s === "want" ? "to read" : STATUS_LABEL[s].toLowerCase()}</dt>
              </div>
            ))}
          </dl>
          <div className="sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:self-center">
            <ProfileFollow username={profile.username} />
          </div>
        </section>

        {items.length === 0 && <p className="py-20 text-center text-lg text-muted">No books on the shelves yet.</p>}

        {reading.length > 0 && (
          <Section title="Reading now" n={reading.length}>
            <ShelfGrid items={reading} />
          </Section>
        )}
        {read.length > 0 && (
          <Section title="Read" n={read.length}>
            <ShelfGrid items={read} />
          </Section>
        )}
        {want.length > 0 && (
          <Section title="Want to read" n={want.length}>
            <ShelfGrid items={want} />
          </Section>
        )}

        <aside className="mt-20 overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-center text-white sm:py-16">
          <p className="t-display text-3xl sm:text-5xl">Keep a shelf of your own.</p>
          <p className="mx-auto mt-3 max-w-md text-balance text-lg text-white/75">Three shelves, one link to share. Free and open source.</p>
          <Link href="/login" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-base font-bold text-ink transition hover:brightness-110 active:scale-[0.98]">
            Start your shelf
          </Link>
        </aside>
      </main>
    </>
  );
}

function Section({ title, n, children }: { title: string; n: number; children: React.ReactNode }) {
  return (
    <section className="mt-14 sm:mt-16">
      <h2 className="mb-6 flex items-baseline gap-3">
        <span className="t-display text-3xl sm:text-4xl">{title}</span>
        <span className="text-lg font-semibold tabular-nums text-muted">{n}</span>
      </h2>
      {children}
    </section>
  );
}
