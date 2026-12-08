import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearAuthCookies, REFRESH_TOKEN_COOKIE, setAuthCookies } from "@/lib/auth-cookies";
import { backendFetch } from "@/lib/server-api";
import type { AuthResponse } from "@/types/domain";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    const res = NextResponse.json({ code: "NO_REFRESH_TOKEN", message: "Session expired" }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }

  try {
    const upstream = await backendFetch("/api/v1/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!upstream.ok) {
      const res = NextResponse.json({ code: "REFRESH_FAILED", message: "Session expired" }, { status: 401 });
      clearAuthCookies(res);
      return res;
    }

    const auth = (await upstream.json()) as AuthResponse;
    const response = NextResponse.json({ user: auth.user }, { status: 200 });
    setAuthCookies(response, auth);
    return response;
  } catch {
    return NextResponse.json(
      { code: "REFRESH_ERROR", message: "Unable to refresh session" },
      { status: 502 }
    );
  }
}
