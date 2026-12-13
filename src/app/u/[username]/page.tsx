import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShelfGrid from "@/components/ShelfGrid";
import { ProfileFollow } from "@/components/FollowButton";
import { getPublicProfile } from "@/lib/profile";

export const revalidate = 60;

// Render on first request, then serve from the ISR cache.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const data = await getPublicProfile(username);
  if (!data) return { title: "Shelf not found", robots: { index: false } };
  const name = data.profile.display_name || `@${data.profile.username}`;
  const read = data.items.filter((i) => i.status === "read").length;
  const reading = data.items.find((i) => i.status === "reading");
  const description = `${read} book${read === 1 ? "" : "s"} read${
    reading ? `. Currently reading ${reading.book.title}` : ""
  }.`;
  return {
    title: `${name}'s shelves`,
    description,
    openGraph: { title: `${name}'s shelves on Minerva`, description, type: "profile" },
    twitter: { card: "summary_large_image", title: `${name}'s shelves on Minerva`, description },
  };
}

export default async function PublicProfile({ params }: Props) {
  const { username } = await params;
  const data = await getPublicProfile(username);
  if (!data) notFound();
  const { profile, items } = data;
  const by = (s: string) => items.filter((i) => i.status === s);
  const reading = by("reading");
  const want = by("want");
  const read = by("read").sort((a, b) => (b.finished_at ?? "").localeCompare(a.finished_at ?? ""));

  return (
    <>
      <header className="bg-ink">
        <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-5 sm:h-24">
          <Link href="/" aria-label="Minerva">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-horizontal-dark.svg" alt="Minerva" width={168} height={45} className="h-9 w-auto sm:h-12" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-md bg-accent px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-ink transition hover:brightness-110"
          >
            Make your own
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-24">
        <div className="pb-4 pt-10 sm:pt-14">
          <h1 className="font-serif text-4xl sm:text-5xl">
            {profile.display_name || `@${profile.username}`}
          </h1>
          <p className="mt-2 text-muted">
            @{profile.username} · {read.length} read · {reading.length} reading · {want.length} to read
          </p>
          <div className="mt-5">
            <ProfileFollow username={profile.username} />
          </div>
        </div>

        {items.length === 0 && (
          <p className="py-16 text-center text-muted">No books on the shelves yet.</p>
        )}

        {reading.length > 0 && (
          <Section title="Reading">
            <ShelfGrid items={reading} />
          </Section>
        )}
        {read.length > 0 && (
          <Section title="Read">
            <ShelfGrid items={read} />
          </Section>
        )}
        {want.length > 0 && (
          <Section title="Want to read">
            <ShelfGrid items={want} />
          </Section>
        )}
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-6 border-b border-line pb-3 font-serif text-2xl">{title}</h2>
      {children}
    </section>
  );
}
