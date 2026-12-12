import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, db, isConfigured } from "@/lib/firebase/admin";
import { SESSION_COOKIE } from "@/lib/session";
import type { Profile } from "@/lib/types";

export type Viewer = {
  user: { uid: string; email: string | null; name: string | null };
  profile: Profile | null;
};

/** Current user + profile, or null when signed out. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const store = await cookies(); // opts the route into dynamic rendering
  const cookie = store.get(SESSION_COOKIE)?.value;
  if (!cookie || !isConfigured()) return null;
  try {
    const token = await adminAuth().verifySessionCookie(cookie);
    const snap = await db().doc(`profiles/${token.uid}`).get();
    return {
      user: { uid: token.uid, email: token.email ?? null, name: (token.name as string) ?? null },
      profile: snap.exists ? ({ id: token.uid, ...snap.data() } as Profile) : null,
    };
  } catch (e) {
    // Don't hide misconfig (bad key, missing Firestore database) as "signed out".
    console.error("[getViewer] failed:", e instanceof Error ? e.message : e);
    return null;
  }
});

/** Signed-in user who has chosen a username. Redirects otherwise. */
export async function requireProfile() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.profile) redirect("/onboarding");
  return { user: viewer.user, profile: viewer.profile };
}
