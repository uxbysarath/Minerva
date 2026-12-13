import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import BookDetail from "@/components/BookDetail";
import { getItem } from "@/lib/data";

export const metadata = { title: "Book" };

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const { user, profile } = await requireProfile();
  if (!/^[A-Za-z0-9_-]{1,300}$/.test(id)) notFound();
  const item = await getItem(user.uid, id);
  if (!item) notFound();

  return (
    <>
      <Header signedIn username={profile.username} />
      <BookDetail item={item} saved={Boolean(saved)} />
    </>
  );
}
