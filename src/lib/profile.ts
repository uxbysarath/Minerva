import "server-only";
import { db } from "@/lib/firebase/admin";
import { listItems } from "@/lib/data";

/** Public profile + shelves. Returns null when missing or private. */
export async function getPublicProfile(username: string) {
  const name = username.toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) return null;
  const u = await db().doc(`usernames/${name}`).get();
  if (!u.exists) return null;
  const uid = u.data()!.uid as string;
  const p = await db().doc(`profiles/${uid}`).get();
  const profile = p.data();
  if (!profile || !profile.is_public) return null;
  return {
    profile: { username: profile.username as string, display_name: (profile.display_name as string) ?? null },
    items: await listItems(uid),
  };
}
