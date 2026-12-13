import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { getItem } from "@/lib/data";
import { defaultMood, defaultTheme, isMood, isTheme } from "@/lib/share";
import { renderStory } from "@/lib/storyCard";

/** The reader's own story image. Only the owner of a book can render it. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer?.profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!/^[A-Za-z0-9_-]{1,300}$/.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const item = await getItem(viewer.user.uid, id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const q = request.nextUrl.searchParams;
  const mood = isMood(q.get("mood")) ? (q.get("mood") as never) : defaultMood(item.status, item.rating);
  const theme = isTheme(q.get("theme")) ? (q.get("theme") as never) : defaultTheme(item.book.title);
  const message = (q.get("msg") ?? "").replace(/\s+/g, " ").trim().slice(0, 140);
  const showRating = q.get("stars") !== "0";

  const image = await renderStory({
    title: item.book.title,
    authors: item.book.authors,
    cover_url: item.book.cover_url,
    isbn: item.book.isbn,
    rating: showRating ? item.rating : null,
    mood,
    theme,
    message,
    username: viewer.profile.username,
  });
  image.headers.set("Cache-Control", "private, max-age=60");
  return image;
}
