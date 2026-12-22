import { NextResponse, type NextRequest } from "next/server";

const COOKIE_NAME = "portfolio_session";

// Lightweight gate: redirects visitors without a session cookie away from the
// admin UI. The pages and API routes still verify the signed cookie themselves.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasCookie = Boolean(request.cookies.get(COOKIE_NAME)?.value);

  // The login page handles its own "already signed in" redirect server-side.
  if (pathname === "/admin/login") return NextResponse.next();

  const isProtectedApi =
    pathname.startsWith("/api/content") ||
    pathname.startsWith("/api/upload") ||
    (pathname.startsWith("/api/messages") && request.method !== "POST");

  if (pathname.startsWith("/admin") || isProtectedApi) {
    if (!hasCookie) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const login = new URL("/admin/login", request.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/content/:path*", "/api/upload/:path*", "/api/messages/:path*"],
};
