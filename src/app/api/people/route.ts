import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { followingAmong, searchPeople } from "@/lib/friends";

export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 40) ?? "";
  const people = await searchPeople(q, viewer.user.uid);
  const following = await followingAmong(viewer.user.uid, people.map((p) => p.uid));
  return NextResponse.json({
    people: people.map((p) => ({
      username: p.username,
      display_name: p.display_name,
      following: following.has(p.uid),
    })),
  });
}
