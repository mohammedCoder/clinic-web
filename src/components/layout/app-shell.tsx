"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  FileBarChart,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  ShieldAlert,
  Stethoscope,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useDirection } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getNavItemsForRole, type NavItem } from "@/lib/auth-policy";
import { cn } from "@/lib/utils";
import type { UserSummary } from "@/types/domain";

const ICON_MAP: Record<NavItem["iconName"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Users,
  CalendarDays,
  Receipt,
  FileBarChart,
  UserCog,
  ShieldAlert,
};

interface AppShellProps {
  user: UserSummary;
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { dir, toggleDirection } = useDirection();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = React.useMemo(() => getNavItemsForRole(user.role), [user.role]);
  const clinicItems = navItems.filter((item) => item.section === "clinic");
  const adminItems = navItems.filter((item) => item.section === "admin");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  const renderNavSection = (title: string, items: NavItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </p>
        {items.map((item) => {
          const Icon = ICON_MAP[item.iconName];
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-slate-700 hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-64 shrink-0 flex-col border-e border-border bg-card lg:flex"
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div className="text-start">
            <p className="text-sm font-bold leading-none text-foreground">ClinicCare</p>
            <p className="mt-1 text-xs text-muted-foreground">{user.branch}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-6 p-4">
          {renderNavSection("Clinic", clinicItems)}
          {renderNavSection("Administration", adminItems)}
        </nav>
        <div className="border-t border-border p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 text-start">
              <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant="secondary">{user.role}</Badge>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 flex-col bg-card p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-primary" />
                <span className="font-bold">ClinicCare</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 space-y-6">
              {renderNavSection("Clinic", clinicItems)}
              {renderNavSection("Administration", adminItems)}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium text-muted-foreground lg:hidden">ClinicCare</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleDirection}
              aria-label="Toggle text direction between LTR and RTL"
              title="Toggle LTR / RTL (Arabic-ready)"
            >
              <Languages className="h-4 w-4" />
              <span>{dir === "ltr" ? "LTR" : "RTL"}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Sign out">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
