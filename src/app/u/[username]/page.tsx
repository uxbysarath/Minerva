import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import { getPublicProfile } from "@/lib/profile";
import type { ShelfItem } from "@/lib/types";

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
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4">
        <Link href="/" aria-label="Minerva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-horizontal.svg" alt="Minerva" width={105} height={28} className="h-7 w-auto" />
        </Link>
        <Link href="/login" className="btn-quiet">
          Make your own
        </Link>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-20">
        <div className="pb-6 pt-4">
          <h1 className="font-serif text-3xl sm:text-4xl">
            {profile.display_name || `@${profile.username}`}
          </h1>
          <p className="mt-1 text-sm text-muted">
            @{profile.username} · {read.length} read · {reading.length} reading · {want.length} to read
          </p>
        </div>

        {items.length === 0 && (
          <p className="py-16 text-center text-muted">No books on the shelves yet.</p>
        )}

        {reading.length > 0 && (
          <Section title="Reading">
            <CoverGrid items={reading} />
          </Section>
        )}
        {want.length > 0 && (
          <Section title="Want to read">
            <CoverGrid items={want} />
          </Section>
        )}
        {read.length > 0 && (
          <Section title="Read">
            <ul className="divide-y divide-line">
              {read.map((i) => (
                <li key={i.id} className="flex gap-4 py-4">
                  <Cover url={i.book.cover_url} title={i.book.title} small className="w-14 shrink-0 sm:w-16" />
                  <div className="min-w-0">
                    <p className="font-serif text-lg leading-snug">{i.book.title}</p>
                    <p className="text-sm text-muted">{i.book.authors.join(", ")}</p>
                    <div className="mt-1.5">
                      <Stars value={i.rating} />
                    </div>
                    {i.note && <p className="mt-2 text-sm leading-relaxed text-ink/80">{i.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 border-b border-line pb-2 font-serif text-xl">{title}</h2>
      {children}
    </section>
  );
}

function CoverGrid({ items }: { items: ShelfItem[] }) {
  return (
    <ul className="grid grid-cols-3 gap-x-5 gap-y-8 sm:grid-cols-5 md:grid-cols-6">
      {items.map((i) => (
        <li key={i.id}>
          <Cover url={i.book.cover_url} title={i.book.title} />
          <div className="ledge" />
          <p className="mt-3 line-clamp-2 font-serif text-sm leading-snug">{i.book.title}</p>
        </li>
      ))}
    </ul>
  );
}
