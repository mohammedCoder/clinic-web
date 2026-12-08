import type { NextResponse } from "next/server";
import type { UserSummary } from "@/types/domain";

export const ACCESS_TOKEN_COOKIE = "clinic_access_token";
export const REFRESH_TOKEN_COOKIE = "clinic_refresh_token";
export const USER_COOKIE = "clinic_user";

const isSecureCookie = process.env.AUTH_COOKIE_SECURE === "true";

export function setAuthCookies(
  response: NextResponse,
  payload: { accessToken: string; refreshToken: string; user: UserSummary }
): void {
  const baseOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureCookie,
    path: "/",
  };

  response.cookies.set(ACCESS_TOKEN_COOKIE, payload.accessToken, {
    ...baseOptions,
    maxAge: 60 * 15,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, payload.refreshToken, {
    ...baseOptions,
    maxAge: 60 * 60 * 24 * 7,
  });
  response.cookies.set(USER_COOKIE, JSON.stringify(payload.user), {
    ...baseOptions,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
  response.cookies.delete(USER_COOKIE);
}

export function parseUserCookie(raw: string | undefined): UserSummary | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSummary;
  } catch {
    return null;
  }
}
