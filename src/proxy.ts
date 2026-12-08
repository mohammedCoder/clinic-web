import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_TOKEN_COOKIE, USER_COOKIE, parseUserCookie } from "@/lib/auth-cookies";
import { canAccessRoute, getDefaultRouteForRole } from "@/lib/auth-policy";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const user = parseUserCookie(request.cookies.get(USER_COOKIE)?.value);
  const isAuthenticated = Boolean(accessToken && user);

  if (!isAuthenticated) {
    if (pathname === "/login") {
      return NextResponse.next();
    }
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" || pathname === "/") {
    return NextResponse.redirect(new URL(getDefaultRouteForRole(user!.role), request.url));
  }

  if (!canAccessRoute(user!.role, pathname)) {
    return NextResponse.redirect(new URL(getDefaultRouteForRole(user!.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
