import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import Header from "@/components/Header";
import BookDetail from "@/components/BookDetail";
import { getItem } from "@/lib/data";
import { bookKey, defaultMood, defaultTheme } from "@/lib/share";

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
      <BookDetail
        item={item}
        saved={Boolean(saved)}
        share={{
          id: item.id,
          title: item.book.title,
          note: item.note,
          hasRating: !!item.rating,
          username: profile.username,
          publicKey: bookKey(item.id, user.uid),
          isPublic: profile.is_public,
          initialMood: defaultMood(item.status, item.rating),
          initialTheme: defaultTheme(item.book.title),
        }}
      />
    </>
  );
}
