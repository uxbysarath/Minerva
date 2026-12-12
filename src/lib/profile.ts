import { createPublicClient } from "@/lib/supabase/server";
import type { ShelfItem } from "@/lib/types";

/** Public profile + shelves. Returns null when missing or private (RLS hides it). */
export async function getPublicProfile(username: string) {
  const supabase = createPublicClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!profile) return null;
  const { data } = await supabase
    .from("shelf_items")
    .select("id, status, rating, note, started_at, finished_at, created_at, books(*)")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });
  return { profile, items: (data ?? []) as unknown as ShelfItem[] };
}
