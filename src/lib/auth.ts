import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/** Current user + profile, or null when signed out. */
export async function getViewer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, is_public")
    .eq("id", user.id)
    .maybeSingle();
  return { supabase, user, profile: profile as Profile | null };
}

/** Signed-in user who has chosen a username. Redirects otherwise. */
export async function requireProfile() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.profile?.username) redirect("/onboarding");
  return viewer as typeof viewer & {
    profile: Profile & { username: string };
  };
}
