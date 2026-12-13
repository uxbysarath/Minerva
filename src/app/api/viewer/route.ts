import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";

/** Who is signed in, for the persistent navigation. Only a username ever leaves here. */
export async function GET() {
  const viewer = await getViewer();
  return NextResponse.json(
    { username: viewer?.profile?.username ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
