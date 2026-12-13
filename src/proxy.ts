import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

const PROTECTED = ["/add", "/book", "/settings", "/suggest", "/onboarding", "/friends"];

/** Cheap gate: bounce visitors with no session cookie. Pages verify the cookie for real. */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const needsAuth = PROTECTED.some((p) => path === p || path.startsWith(p + "/"));
  if (needsAuth && !request.cookies.has(SESSION_COOKIE)) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/add/:path*", "/book/:path*", "/settings/:path*", "/suggest/:path*", "/onboarding/:path*", "/friends/:path*"],
};
