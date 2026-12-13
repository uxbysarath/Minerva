import { NextResponse, type NextRequest } from "next/server";
import { getPublicItem } from "@/lib/profile";
import { defaultMood, defaultTheme, isMood } from "@/lib/share";
import { renderOg } from "@/lib/storyCard";

/** Link-preview image for a shared book. Public, but only for public profiles. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ username: string; key: string }> }) {
  const { username, key } = await params;
  const data = await getPublicItem(username, key);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const m = request.nextUrl.searchParams.get("m");
  const mood = isMood(m) ? m : defaultMood(data.item.status, data.item.rating);
  const image = await renderOg({
    title: data.item.book.title,
    authors: data.item.book.authors,
    cover_url: data.item.book.cover_url,
    isbn: data.item.book.isbn,
    rating: data.item.rating,
    mood,
    theme: defaultTheme(data.item.book.title),
    message: "",
    username: data.profile.username,
  });
  image.headers.set("Cache-Control", "public, max-age=300, s-maxage=3600");
  return image;
}
