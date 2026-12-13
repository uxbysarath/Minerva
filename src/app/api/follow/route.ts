import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { followState, setFollow } from "@/lib/friends";

export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ signedIn: false });
  const username = request.nextUrl.searchParams.get("username") ?? "";
  const state = await followState(viewer.user.uid, username);
  if (!state) return NextResponse.json({ signedIn: true, available: false });
  return NextResponse.json({ signedIn: true, available: true, ...state });
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { username?: string; follow?: boolean };
  if (typeof body.username !== "string" || typeof body.follow !== "boolean")
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const res = await setFollow(viewer.user.uid, body.username, body.follow);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
