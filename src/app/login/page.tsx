import * as React from "react";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-50/60 via-background to-slate-100 p-4"
    >
      <Suspense fallback={<Skeleton className="h-96 w-full max-w-md rounded-xl" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
