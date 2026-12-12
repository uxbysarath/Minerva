import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { searchBooks } from "@/lib/books";

export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 200) ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });
  const results = await searchBooks(q);
  return NextResponse.json({ results });
}
