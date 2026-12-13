import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookLinks from "@/components/BookLinks";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import PublicHeader from "@/components/PublicHeader";
import { ProfileFollow } from "@/components/FollowButton";
import { getPublicItem } from "@/lib/profile";
import { MOODS, defaultMood, isMood } from "@/lib/share";

export const revalidate = 60;

type Props = {
  params: Promise<{ username: string; key: string }>;
  searchParams: Promise<{ m?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { username, key } = await params;
  const { m } = await searchParams;
  const data = await getPublicItem(username, key);
  if (!data) return { title: "Book not found", robots: { index: false } };
  const mood = isMood(m) ? m : defaultMood(data.item.status, data.item.rating);
  const who = data.profile.display_name || `@${data.profile.username}`;
  const title = `${who} ${MOODS[mood].verb} ${data.item.book.title}`;
  const image = `/api/og/${data.profile.username}/${encodeURIComponent(key)}?m=${mood}`;
  return {
    title,
    description: `${data.item.book.authors.join(", ")} · on Minerva`,
    openGraph: { title, type: "article", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}

export default async function SharedBookPage({ params, searchParams }: Props) {
  const { username, key } = await params;
  const { m } = await searchParams;
  const data = await getPublicItem(username, key);
  if (!data) notFound();
  const { item, profile } = data;
  const mood = isMood(m) ? m : defaultMood(item.status, item.rating);
  const who = profile.display_name || `@${profile.username}`;

  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-10 sm:pt-14">
        <p className="inline-block rounded-full bg-ink px-4 py-2 text-sm font-bold uppercase tracking-[0.14em] text-white">
          {MOODS[mood].chip}
        </p>
        <div className="mt-8 flex flex-col items-start gap-8 sm:flex-row">
          <Cover url={item.book.cover_url} title={item.book.title} natural className="book-open w-48 shrink-0 sm:w-56" priority />
          <div className="min-w-0">
            <h1 className="font-serif text-3xl leading-tight sm:text-5xl">{item.book.title}</h1>
            <p className="mt-2 text-xl text-muted">{item.book.authors.join(", ")}</p>
            {item.rating ? (
              <div className="mt-4">
                <Stars value={item.rating} size={28} />
              </div>
            ) : null}
            <p className="mt-6 text-lg">
              Shared by{" "}
              <Link href={`/u/${profile.username}`} className="font-semibold underline underline-offset-4">
                {who}
              </Link>
            </p>
            <div className="mt-4">
              <ProfileFollow username={profile.username} />
            </div>
          </div>
        </div>
        <div className="mt-12">
          <BookLinks book={item.book} />
        </div>
        <div className="mt-14 rounded-2xl border-2 border-dashed border-ink/20 p-6 text-center">
          <p className="font-serif text-2xl">Keep your own shelf</p>
          <p className="mt-2 text-lg text-muted">Minerva is a simple, visual book tracker. Free and open source.</p>
          <Link href="/login" className="btn mt-5">
            Start your shelf
          </Link>
        </div>
      </main>
    </>
  );
}
