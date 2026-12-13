import "server-only";
import { FieldPath } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import { listItems } from "@/lib/data";
import { USERNAME_RE, type ShelfItem } from "@/lib/types";

export type Person = { uid: string; username: string; display_name: string | null };
export type FriendItem = ShelfItem & { friend: Person };

const followId = (follower: string, followee: string) => `${follower}_${followee}`;

/** Only people who chose a public profile are ever returned. */
async function publicPeople(uids: string[]): Promise<Person[]> {
  const unique = [...new Set(uids)];
  if (!unique.length) return [];
  const snaps = await db().getAll(...unique.map((u) => db().doc(`profiles/${u}`)));
  return snaps.flatMap((s) => {
    const d = s.data();
    return d && d.is_public && d.username
      ? [{ uid: s.id, username: d.username as string, display_name: (d.display_name as string) ?? null }]
      : [];
  });
}

/** Which of these people does the viewer already follow? */
export async function followingAmong(viewerUid: string, uids: string[]): Promise<Set<string>> {
  if (!uids.length) return new Set();
  const snaps = await db().getAll(...uids.map((u) => db().doc(`follows/${followId(viewerUid, u)}`)));
  return new Set(uids.filter((_, i) => snaps[i].exists));
}

/** Username prefix search over public profiles. Never searches by email. */
export async function searchPeople(q: string, selfUid: string, limit = 12): Promise<Person[]> {
  const term = q.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  if (term.length < 2) return [];
  const snap = await db()
    .collection("usernames")
    .where(FieldPath.documentId(), ">=", term)
    .where(FieldPath.documentId(), "<", term + "")
    .limit(limit + 1)
    .get();
  const uids = snap.docs.map((d) => d.data().uid as string).filter((u) => u && u !== selfUid);
  return (await publicPeople(uids)).slice(0, limit);
}

export async function listFollowing(uid: string): Promise<Person[]> {
  const snap = await db().collection("follows").where("follower", "==", uid).limit(200).get();
  const people = await publicPeople(snap.docs.map((d) => d.data().followee as string));
  return people.sort((a, b) => a.username.localeCompare(b.username));
}

/** What the people you follow are reading now and have recently finished. */
export async function friendsActivity(people: Person[]) {
  const batches = await Promise.all(
    people.slice(0, 30).map(async (p) => {
      const items = await listItems(p.uid);
      return items
        .filter((i) => i.status === "reading" || i.status === "read")
        .map((i): FriendItem => ({ ...i, friend: p }));
    }),
  );
  const all = batches.flat();
  const reading = all
    .filter((i) => i.status === "reading")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20);
  const finished = all
    .filter((i) => i.status === "read")
    .sort((a, b) => (b.finished_at ?? b.created_at).localeCompare(a.finished_at ?? a.created_at))
    .slice(0, 20);
  return { reading, finished };
}

async function resolve(username: string): Promise<Person | null> {
  const name = username.toLowerCase();
  if (!USERNAME_RE.test(name)) return null;
  const u = await db().doc(`usernames/${name}`).get();
  if (!u.exists) return null;
  return (await publicPeople([u.data()!.uid as string]))[0] ?? null;
}

export async function followState(viewerUid: string, username: string) {
  const target = await resolve(username);
  if (!target) return null;
  const following = (await followingAmong(viewerUid, [target.uid])).has(target.uid);
  return { self: target.uid === viewerUid, following };
}

export async function setFollow(viewerUid: string, username: string, follow: boolean) {
  const target = await resolve(username);
  if (!target) return { ok: false as const, error: "That reader isn't available." };
  if (target.uid === viewerUid) return { ok: false as const, error: "You can't follow yourself." };
  const ref = db().doc(`follows/${followId(viewerUid, target.uid)}`);
  if (follow) {
    await ref.set({ follower: viewerUid, followee: target.uid, created_at: new Date().toISOString() });
  } else {
    await ref.delete();
  }
  return { ok: true as const, following: follow };
}
