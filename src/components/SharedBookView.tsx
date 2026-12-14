import Link from "next/link";
import AddToList from "@/components/AddToList";
import Avatar from "@/components/Avatar";
import BookLinks from "@/components/BookLinks";
import Cover from "@/components/Cover";
import Stars from "@/components/Stars";
import { ProfileFollow } from "@/components/FollowButton";
import { hires } from "@/lib/coverUrl";
import { MOODS, type MoodId } from "@/lib/share";
import type { ShelfItem } from "@/lib/types";

/** What a friend lands on from a story or a message: the book, who shared it, where to find it. */
export default function SharedBookView({
  item,
  profile,
  mood,
  bookKey,
  signedIn,
  isOwner,
}: {
  item: ShelfItem;
  profile: { username: string; display_name: string | null };
  mood: MoodId;
  bookKey: string;
  signedIn: boolean;
  isOwner: boolean;
}) {
  const who = profile.display_name || `@${profile.username}`;
  const wash = item.book.cover_url ? hires(item.book.cover_url) : null;

  return (
    <>
      <main className="pb-28">
        <section className="relative overflow-hidden">
          {wash && (
            <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_50%,transparent_100%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={wash} alt="" referrerPolicy="no-referrer" className="h-full w-full scale-125 object-cover opacity-40 blur-3xl" />
            </div>
          )}
          <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-5 pb-16 pt-10 sm:grid-cols-[minmax(0,19rem)_1fr] sm:gap-14 sm:pb-24 sm:pt-16">
            <Cover url={item.book.cover_url} isbn={item.book.isbn} title={item.book.title} natural priority className="book-open mx-auto w-52 sm:w-full" />
            <div className="min-w-0 text-center sm:text-left">
              <p className="inline-flex rounded-full bg-accent px-4 py-2 text-[13px] font-bold uppercase tracking-[0.14em] text-ink">
                {MOODS[mood].chip}
              </p>
              <h1 className="t-display mt-5 break-words text-[2.4rem] sm:text-6xl">{item.book.title}</h1>
              <p className="mt-3 text-xl text-ink/70 sm:text-2xl">{item.book.authors.join(", ")}</p>
              {item.rating ? (
                <div className="mt-5 flex justify-center sm:justify-start">
                  <Stars value={item.rating} size={30} />
                </div>
              ) : null}
              {!isOwner && (
                <div className="mt-7 flex justify-center sm:justify-start">
                  <AddToList username={profile.username} bookKey={bookKey} signedIn={signedIn} />
                </div>
              )}
              <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href={`/u/${profile.username}`} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white/80 py-1.5 pl-1.5 pr-5 text-base font-semibold shadow-[0_0_0_1px_rgba(31,42,68,0.1)] backdrop-blur transition hover:bg-white">
                  <Avatar name={who} size={36} />
                  <span className="truncate">Shared by {who}</span>
                </Link>
                <ProfileFollow username={profile.username} />
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-5 pt-2">
          <BookLinks book={item.book} />
          {!signedIn && (
          <aside className="mt-16 overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-center text-white">
            <p className="t-display text-3xl sm:text-4xl">Keep a shelf of your own.</p>
            <p className="mx-auto mt-3 max-w-md text-balance text-lg text-white/75">Save books, rate them, share them. Free and open source.</p>
            <Link href="/login" className="mt-7 inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-base font-bold text-ink transition hover:brightness-110 active:scale-[0.98]">
              Start your shelf
            </Link>
          </aside>
          )}
        </div>
      </main>
    </>
  );
}
