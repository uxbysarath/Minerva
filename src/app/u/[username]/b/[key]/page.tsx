import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SharedBookView from "@/components/SharedBookView";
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
  const mood = isMood(m) ? m : defaultMood(data.item.status, data.item.rating);
  return <SharedBookView item={data.item} profile={data.profile} mood={mood} />;
}
