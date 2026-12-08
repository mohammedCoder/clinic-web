import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getServerSession } from "@/lib/server-api";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { user, accessToken } = await getServerSession();
  if (!user || !accessToken) {
    redirect("/login");
  }

  return <AppShell user={user}>{children}</AppShell>;
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-8">
          <Skeleton className="h-96 w-full max-w-5xl rounded-xl" />
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
