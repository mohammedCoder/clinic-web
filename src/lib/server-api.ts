import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE, USER_COOKIE, parseUserCookie } from "@/lib/auth-cookies";
import { mockBackendFetch } from "@/lib/mock-backend";
import { err, ok, type ApiError, type Result } from "@/lib/result";
import type { UserSummary } from "@/types/domain";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";

export async function backendFetch(path: string, init?: RequestInit): Promise<Response> {
  if (process.env.CLINIC_MOCK_API === "true") {
    return mockBackendFetch(path, init);
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return fetch(`${API_BASE_URL}${normalized}`, init);
}

export async function getServerSession(): Promise<{
  accessToken: string | null;
  user: UserSummary | null;
}> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
  const user = parseUserCookie(cookieStore.get(USER_COOKIE)?.value);
  return { accessToken, user };
}

export async function serverApiGet<T>(path: string): Promise<Result<T, ApiError>> {
  const { accessToken } = await getServerSession();
  try {
    const response = await backendFetch(path, {
      method: "GET",
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      cache: "no-store",
    });

    if (!response.ok) {
      return err({
        status: response.status,
        code: `HTTP_${response.status}`,
        message: response.statusText || "Backend request failed",
      });
    }

    const data = (await response.json()) as T;
    return ok(data);
  } catch (error) {
    return err({
      status: 0,
      code: "BACKEND_UNREACHABLE",
      message: error instanceof Error ? error.message : "Could not reach backend API",
    });
  }
}
