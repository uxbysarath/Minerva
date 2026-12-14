import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { PENDING_ADD_COOKIE, addSharedBook } from "@/lib/shelfWrite";

/** Finish "Add to my list" after sign-in: the book picked on a shared page lands on the new shelf. */
export async function GET(request: NextRequest) {
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  const viewer = await getViewer();
  if (!viewer) return to("/login"); // keep the pending book until they are signed in
  if (!viewer.profile) return to("/onboarding");

  const raw = request.cookies.get(PENDING_ADD_COOKIE)?.value ?? "";
  const [username, key] = decodeURIComponent(raw).split("/");
  let added = false;
  if (username && key) added = await addSharedBook(viewer.user.uid, username, key).catch(() => false);
  const res = to(added ? "/?shelf=want" : "/");
  res.cookies.delete(PENDING_ADD_COOKIE); // always cleared, so it can never loop
  return res;
}
