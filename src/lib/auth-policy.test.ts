import { describe, expect, it } from "vitest";
import { canAccessRoute, getDefaultRouteForRole, getNavItemsForRole } from "./auth-policy";

describe("auth-policy", () => {
  it("maps each role to its expected default landing route", () => {
    expect(getDefaultRouteForRole("ADMIN")).toBe("/dashboard");
    expect(getDefaultRouteForRole("DOCTOR")).toBe("/appointments");
    expect(getDefaultRouteForRole("RECEPTIONIST")).toBe("/patients");
    expect(getDefaultRouteForRole("BILLING")).toBe("/billing");
  });

  it("restricts admin-only routes to ADMIN", () => {
    expect(canAccessRoute("ADMIN", "/users")).toBe(true);
    expect(canAccessRoute("ADMIN", "/audit-log")).toBe(true);
    expect(canAccessRoute("DOCTOR", "/users")).toBe(false);
    expect(canAccessRoute("RECEPTIONIST", "/audit-log")).toBe(false);
    expect(canAccessRoute("BILLING", "/users")).toBe(false);
  });

  it("hides unauthorized nav items by role", () => {
    const doctorNav = getNavItemsForRole("DOCTOR").map((item) => item.href);
    expect(doctorNav).not.toContain("/users");
    expect(doctorNav).not.toContain("/audit-log");
    expect(doctorNav).not.toContain("/billing");
    expect(doctorNav).toContain("/appointments");

    const adminNav = getNavItemsForRole("ADMIN").map((item) => item.href);
    expect(adminNav).toContain("/users");
    expect(adminNav).toContain("/audit-log");
  });
});
