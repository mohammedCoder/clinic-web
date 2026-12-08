import { describe, expect, it } from "vitest";
import { err, mapResult, ok, unwrapOr } from "./result";

describe("result utilities", () => {
  it("creates ok and error discriminated unions", () => {
    const success = ok(42);
    expect(success).toEqual({ ok: true, data: 42 });

    const failure = err({ status: 400, code: "BAD_REQUEST", message: "Invalid input" });
    expect(failure.ok).toBe(false);
    if (!failure.ok) {
      expect(failure.error.code).toBe("BAD_REQUEST");
    }
  });

  it("maps ok values and preserves errors", () => {
    const doubled = mapResult(ok(21), (n) => n * 2);
    expect(doubled).toEqual({ ok: true, data: 42 });

    const failure = err({ status: 404, code: "NOT_FOUND", message: "Missing" });
    expect(mapResult(failure, () => "unused")).toEqual(failure);
  });

  it("unwraps ok values or returns fallback", () => {
    expect(unwrapOr(ok("hello"), "fallback")).toBe("hello");
    expect(unwrapOr(err({ status: 500, code: "ERR", message: "Boom" }), "fallback")).toBe(
      "fallback"
    );
  });
});
