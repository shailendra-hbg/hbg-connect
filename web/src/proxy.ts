import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const PUBLIC = ["/login", "/signup", "/forgot-password", "/invite"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const isPublic = PUBLIC.some((p) => pathname.startsWith(p));
  if (!session && !isPublic) {
    const url = new URL("/login", req.url);
    if (pathname !== "/" && pathname !== "/dashboard") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  /* the app rejected this session (signed out everywhere, password changed, account closed): drop the cookie
     so /login does not bounce back to /dashboard */
  if (pathname === "/login" && req.nextUrl.searchParams.has("expired")) {
    /* clear it once and move to a clean URL, so the login form (which posts to its own URL) keeps the new cookie */
    const res = NextResponse.redirect(new URL("/login?ended=1", req.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  if (session && PUBLIC.includes(pathname)) return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|img/|logo.*\\.png).*)"],
};
