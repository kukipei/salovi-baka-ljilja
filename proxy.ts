import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Optimistic check: only looks for the session cookie (no DB query).
// The real check happens in pages/actions via requireSession().
// Logged-in users are sent away from /login by the login page itself (real
// session check): doing it here on the cookie alone loops /login <-> /account
// when the cookie is stale.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const login = new URL("/login", request.url);
    // A bad/expired email verification link lands on /account?error=<code>;
    // keep the code so the login page can show it.
    const error = request.nextUrl.searchParams.get("error");
    if (error) login.searchParams.set("error", error);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"], // protected routes
};
