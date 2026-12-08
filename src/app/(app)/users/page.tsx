import { redirect } from "next/navigation";
import { UsersClient } from "@/components/admin/users-client";
import { getDefaultRouteForRole } from "@/lib/auth-policy";
import { getServerSession, serverApiGet } from "@/lib/server-api";
import type { UserSummary } from "@/types/domain";

export const metadata = {
  title: "Users",
};

export default async function UsersPage() {
  const { user } = await getServerSession();
  if (!user || user.role !== "ADMIN") {
    redirect(user ? getDefaultRouteForRole(user.role) : "/login");
  }

  const result = await serverApiGet<UserSummary[]>("/api/v1/admin/users");
  return <UsersClient initialUsers={result.ok ? result.data : []} />;
}
