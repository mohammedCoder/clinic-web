"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Lock, Mail, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { canAccessRoute, getDefaultRouteForRole } from "@/lib/auth-policy";
import type { UserSummary } from "@/types/domain";

const loginSchema = z.object({
  email: z.string().email("Enter a valid clinic email address"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      const errBody = (await response.json().catch(() => null)) as { message?: string } | null;
      const message = errBody?.message ?? "Invalid credentials";
      setServerError(message);
      toast.error(message);
      return;
    }

    const data = (await response.json()) as { user: UserSummary };
    toast.success(`Welcome back, ${data.user.name}`);

    const nextParam = searchParams.get("next");
    const destination =
      nextParam && canAccessRoute(data.user.role, nextParam)
        ? nextParam
        : getDefaultRouteForRole(data.user.role);

    router.push(destination);
    router.refresh();
  };

  return (
    <Card className="w-full max-w-md border-border/80 shadow-md">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Stethoscope className="h-6 w-6" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">ClinicCare Portal</CardTitle>
        <CardDescription>Sign in with your staff account to access the clinic system</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {serverError}
            </div>
          ) : null}

          <div className="space-y-1.5 text-start">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@clinic.local"
                className="ps-9"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </div>
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5 text-start">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="ps-9"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
            </div>
            {errors.password ? (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>

          <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Quick role presets (for local/demo):</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(
                [
                  ["Admin", "admin@clinic.local"],
                  ["Doctor", "doctor@clinic.local"],
                  ["Reception", "reception@clinic.local"],
                  ["Billing", "billing@clinic.local"],
                ] as const
              ).map(([label, email]) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => {
                    setValue("email", email, { shouldValidate: true });
                    setValue("password", "clinic123", { shouldValidate: true });
                  }}
                  className="rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
