import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { getItem } from "@/lib/data";
import { bookKey, defaultMood, defaultTheme } from "@/lib/share";
import Header from "@/components/Header";
import ShareStudio from "./ShareStudio";

export const metadata = { title: "Share a book" };

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, profile } = await requireProfile();
  if (!/^[A-Za-z0-9_-]{1,300}$/.test(id)) notFound();
  const item = await getItem(user.uid, id);
  if (!item) notFound();

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-4">
        <Link href={`/book/${item.id}`} className="btn-quiet -ml-4">
          ← Back to the book
        </Link>
        <h1 className="t-display mt-4 text-[2.2rem] sm:text-5xl">Share “{item.book.title}”</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted">
          Make a story card for Instagram, WhatsApp or anywhere else. Recommend it, brag about it, or just say you’re reading it.
        </p>
        <div className="mt-10">
          <ShareStudio
            id={item.id}
            title={item.book.title}
            note={item.note}
            hasRating={!!item.rating}
            username={profile.username}
            publicKey={bookKey(item.id, user.uid)}
            isPublic={profile.is_public}
            initialMood={defaultMood(item.status, item.rating)}
            initialTheme={defaultTheme(item.book.title)}
          />
        </div>
      </main>
    </>
  );
}
