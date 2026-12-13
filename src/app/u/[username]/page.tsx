import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfileView from "@/components/ProfileView";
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
  return <ProfileView profile={data.profile} items={data.items} />;
}
