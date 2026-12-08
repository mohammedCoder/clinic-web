import { redirect } from "next/navigation";
import { AuditLogClient } from "@/components/admin/audit-log-client";
import { getDefaultRouteForRole } from "@/lib/auth-policy";
import { getServerSession, serverApiGet } from "@/lib/server-api";
import type { AuditLogEntry } from "@/types/domain";

export const metadata = {
  title: "Audit Log",
};

export default async function AuditLogPage() {
  const { user } = await getServerSession();
  if (!user || user.role !== "ADMIN") {
    redirect(user ? getDefaultRouteForRole(user.role) : "/login");
  }

  const result = await serverApiGet<AuditLogEntry[]>("/api/v1/admin/audit-logs");
  return <AuditLogClient entries={result.ok ? result.data : []} />;
}
