import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { serverApiGet } from "@/lib/server-api";
import type { DashboardResponse } from "@/types/domain";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const defaultFrom = "2026-11-08";
  const defaultTo = "2026-12-08";
  const result = await serverApiGet<DashboardResponse>(
    `/api/v1/dashboard?from=${defaultFrom}&to=${defaultTo}`
  );

  return (
    <DashboardClient
      initialData={result.ok ? result.data : null}
      defaultFrom={defaultFrom}
      defaultTo={defaultTo}
    />
  );
}
