import type { Role } from "@/types/domain";

export interface NavItem {
  href: string;
  label: string;
  iconName:
    | "LayoutDashboard"
    | "Users"
    | "CalendarDays"
    | "Receipt"
    | "FileBarChart"
    | "UserCog"
    | "ShieldAlert";
  section: "clinic" | "admin";
  allowedRoles: readonly Role[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    iconName: "LayoutDashboard",
    section: "clinic",
    allowedRoles: ["ADMIN", "DOCTOR", "RECEPTIONIST", "BILLING"],
  },
  {
    href: "/patients",
    label: "Patients",
    iconName: "Users",
    section: "clinic",
    allowedRoles: ["ADMIN", "DOCTOR", "RECEPTIONIST", "BILLING"],
  },
  {
    href: "/appointments",
    label: "Appointments",
    iconName: "CalendarDays",
    section: "clinic",
    allowedRoles: ["ADMIN", "DOCTOR", "RECEPTIONIST", "BILLING"],
  },
  {
    href: "/billing",
    label: "Billing",
    iconName: "Receipt",
    section: "clinic",
    allowedRoles: ["ADMIN", "BILLING", "RECEPTIONIST"],
  },
  {
    href: "/reports",
    label: "Reports",
    iconName: "FileBarChart",
    section: "clinic",
    allowedRoles: ["ADMIN", "BILLING", "DOCTOR"],
  },
  {
    href: "/users",
    label: "Users",
    iconName: "UserCog",
    section: "admin",
    allowedRoles: ["ADMIN"],
  },
  {
    href: "/audit-log",
    label: "Audit Log",
    iconName: "ShieldAlert",
    section: "admin",
    allowedRoles: ["ADMIN"],
  },
];

const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/dashboard",
  DOCTOR: "/appointments",
  RECEPTIONIST: "/patients",
  BILLING: "/billing",
};

/** Returns the default landing route after login for a given user role. */
export function getDefaultRouteForRole(role: Role): string {
  return ROLE_HOME[role] ?? "/dashboard";
}

/** Checks whether a user role is permitted to access the given route pathname. */
export function canAccessRoute(role: Role, pathname: string): boolean {
  const matched = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (!matched) {
    return true;
  }
  return matched.allowedRoles.includes(role);
}

/** Filters navigation items to those visible for the given role. */
export function getNavItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.allowedRoles.includes(role));
}
