import { afterEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "./api-client";

describe("apiClient 401 refresh handling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("refreshes token once on 401 and retries the original request", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      // Initial request returns 401
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: "UNAUTHORIZED", message: "Expired" }), {
          status: 401,
        })
      )
      // Refresh succeeds
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      // Retry succeeds
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "p-1" }), { status: 200 }));

    vi.stubGlobal("fetch", fetchMock);

    const result = await apiGet<{ id: string }>("/patients/p-1");
    expect(result).toEqual({ ok: true, data: { id: "p-1" } });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/proxy/patients/p-1");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/auth/refresh");
    expect(fetchMock.mock.calls[2]?.[0]).toBe("/api/proxy/patients/p-1");
  });

  it("returns error when refresh fails", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: "UNAUTHORIZED", message: "Expired" }), {
          status: 401,
        })
      )
      .mockResolvedValueOnce(new Response(null, { status: 401 }));

    vi.stubGlobal("fetch", fetchMock);

    const result = await apiGet<{ id: string }>("/patients/p-1");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.status).toBe(401);
    }
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
