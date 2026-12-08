import { describe, expect, it } from "vitest";
import { formatCurrency, formatCurrencyExact, formatTimeOnly } from "./formatters";

describe("formatters", () => {
  it("formats currency values cleanly", () => {
    expect(formatCurrency(148500)).toContain("148,500");
    expect(formatCurrencyExact(287.5)).toContain("287.50");
  });

  it("formats ISO timestamps to 24h time", () => {
    expect(formatTimeOnly("2026-12-08T09:30:00")).toBe("09:30");
  });
});
