import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/auth-cookies";
import { backendFetch } from "@/lib/server-api";
import type { AuthResponse, LoginRequest } from "@/types/domain";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginRequest;
    const upstream = await backendFetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!upstream.ok) {
      const errorBody = await upstream.json().catch(() => ({
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      }));
      return NextResponse.json(errorBody, { status: upstream.status });
    }

    const auth = (await upstream.json()) as AuthResponse;
    const response = NextResponse.json({ user: auth.user }, { status: 200 });
    setAuthCookies(response, auth);
    return response;
  } catch {
    return NextResponse.json(
      { code: "AUTH_ERROR", message: "Unable to connect to authentication service" },
      { status: 502 }
    );
  }
}
