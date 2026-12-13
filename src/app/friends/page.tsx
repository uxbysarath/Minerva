import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { friendsActivity, listFollowing } from "@/lib/friends";
import Header from "@/components/Header";
import Avatar from "@/components/Avatar";
import ShelfGrid from "@/components/ShelfGrid";
import { FollowButton } from "@/components/FollowButton";
import FindFriends from "./FindFriends";
import ShareLink from "./ShareLink";

export const metadata = { title: "Friends" };

export default async function FriendsPage() {
  const { profile, user } = await requireProfile();
  const following = await listFollowing(user.uid);
  const { reading, finished } = await friendsActivity(following);
  const who = (i: { friend: { username: string; display_name: string | null } }) =>
    i.friend.display_name || `@${i.friend.username}`;

  return (
    <>
      <Header signedIn username={profile.username} />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl">Your reading friends</h1>
            <p className="mt-2 text-lg text-muted">Find people, follow them, and see what is on their shelves.</p>
          </div>
          <ShareLink username={profile.username} />
        </div>

        <div className="mt-8">
          <FindFriends />
        </div>

        {following.length === 0 ? (
          <section className="mt-14 max-w-3xl rounded-2xl border-2 border-dashed border-ink/20 p-8 text-center">
            <p className="font-serif text-2xl">Nobody here yet</p>
            <p className="mt-2 text-lg text-muted">
              Search for a friend’s username above, or send them your shelf link so they can find you.
            </p>
          </section>
        ) : (
          <>
            {reading.length > 0 && (
              <section className="mt-14">
                <h2 className="mb-5 font-serif text-2xl sm:text-3xl">Reading now</h2>
                <ShelfGrid items={reading} caption={who} linkTo={(i) => `/u/${i.friend.username}`} />
              </section>
            )}
            {finished.length > 0 && (
              <section className="mt-14">
                <h2 className="mb-5 font-serif text-2xl sm:text-3xl">Recently finished</h2>
                <ShelfGrid items={finished} caption={who} linkTo={(i) => `/u/${i.friend.username}`} eager={0} />
              </section>
            )}
            {reading.length === 0 && finished.length === 0 && (
              <p className="mt-14 text-lg text-muted">
                Your friends haven’t put any books on the Reading or Read shelves yet.
              </p>
            )}

            <section className="mt-14">
              <h2 className="mb-5 font-serif text-2xl sm:text-3xl">Following · {following.length}</h2>
              <ul className="grid max-w-4xl gap-3 sm:grid-cols-2">
                {following.map((p) => (
                  <li key={p.uid} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white/70 p-4">
                    <Link href={`/u/${p.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={p.display_name || p.username} />
                      <span className="min-w-0">
                        <span className="block truncate font-serif text-lg">{p.display_name || p.username}</span>
                        <span className="block text-base text-muted">@{p.username}</span>
                      </span>
                    </Link>
                    <FollowButton username={p.username} initialFollowing />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
    </>
  );
}
