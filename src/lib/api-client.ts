import { err, ok, type ApiError, type Result } from "@/lib/result";

let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<{
      code: string;
      message: string;
      details: unknown;
    }>;
    return {
      status: response.status,
      code: body.code ?? `HTTP_${response.status}`,
      message: body.message ?? (response.statusText || "Request failed"),
      details: body.details,
    };
  } catch {
    return {
      status: response.status,
      code: `HTTP_${response.status}`,
      message: response.statusText || "Request failed",
    };
  }
}

function toProxyUrl(path: string): string {
  if (path.startsWith("/api/")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  return `/api/proxy/${normalized}`;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  skipAuthRefresh?: boolean;
}

/**
 * Pure functional API client that routes through the Next.js BFF proxy
 * (so httpOnly JWT cookies are attached server-side), handles 401 token refresh
 * with single-flight deduplication, and returns a discriminated union Result.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<Result<T, ApiError>> {
  const url = toProxyUrl(path);
  const execute = () =>
    fetch(url, {
      method: options.method ?? "GET",
      credentials: "include",
      signal: options.signal,
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

  try {
    let response = await execute();

    if (response.status === 401 && !options.skipAuthRefresh) {
      const refreshed = await refreshSession();
      if (refreshed) {
        response = await execute();
      }
    }

    if (!response.ok) {
      return err(await parseErrorResponse(response));
    }

    if (response.status === 204) {
      return ok(undefined as T);
    }

    const data = (await response.json()) as T;
    return ok(data);
  } catch (error) {
    return err({
      status: 0,
      code: "NETWORK_ERROR",
      message: error instanceof Error ? error.message : "Network request failed",
    });
  }
}

export function apiGet<T>(path: string, signal?: AbortSignal): Promise<Result<T, ApiError>> {
  return apiRequest<T>(path, { method: "GET", signal });
}

export function apiPost<T>(
  path: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">
): Promise<Result<T, ApiError>> {
  return apiRequest<T>(path, { ...options, method: "POST", body });
}

export function apiPut<T>(
  path: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">
): Promise<Result<T, ApiError>> {
  return apiRequest<T>(path, { ...options, method: "PUT", body });
}

export async function apiDownloadBlob(path: string): Promise<Result<Blob, ApiError>> {
  const url = toProxyUrl(path);
  try {
    let response = await fetch(url, { method: "GET", credentials: "include" });
    if (response.status === 401) {
      const refreshed = await refreshSession();
      if (refreshed) {
        response = await fetch(url, { method: "GET", credentials: "include" });
      }
    }
    if (!response.ok) {
      return err(await parseErrorResponse(response));
    }
    const blob = await response.blob();
    return ok(blob);
  } catch (error) {
    return err({
      status: 0,
      code: "NETWORK_ERROR",
      message: error instanceof Error ? error.message : "Download failed",
    });
  }
}
