"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Clock, DollarSign, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet } from "@/lib/api-client";
import { formatCurrency } from "@/lib/formatters";
import type { DashboardResponse } from "@/types/domain";

const PIE_COLORS = ["#0f766e", "#0ea5e9", "#f59e0b", "#6366f1"];

interface DashboardClientProps {
  initialData: DashboardResponse | null;
  defaultFrom: string;
  defaultTo: string;
}

export function DashboardClient({
  initialData,
  defaultFrom,
  defaultTo,
}: DashboardClientProps) {
  const [from, setFrom] = React.useState(defaultFrom);
  const [to, setTo] = React.useState(defaultTo);

  const isDefaultRange = from === defaultFrom && to === defaultTo;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard", from, to],
    queryFn: async () => {
      const res = await apiGet<DashboardResponse>(`/dashboard?from=${from}&to=${to}`);
      if (!res.ok) {
        throw new Error(res.error.message);
      }
      return res.data;
    },
    initialData: isDefaultRange && initialData ? initialData : undefined,
  });

  const applyPreset = (days: number) => {
    const end = new Date("2026-12-08");
    const start = new Date(end);
    start.setDate(end.getDate() - days);
    setFrom(start.toISOString().slice(0, 10));
    setTo(end.toISOString().slice(0, 10));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="text-start">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Clinic Overview</h1>
          <p className="text-sm text-muted-foreground">
            Branch revenue, hourly patient flow, and treatment distribution
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-3">
          <div className="space-y-1 text-start">
            <Label htmlFor="dash-from" className="text-xs">
              From
            </Label>
            <Input
              id="dash-from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>
          <div className="space-y-1 text-start">
            <Label htmlFor="dash-to" className="text-xs">
              To
            </Label>
            <Input
              id="dash-to"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>
          <div className="flex gap-1.5">
            <Button variant="outline" size="sm" onClick={() => applyPreset(7)}>
              7d
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset(30)}>
              30d
            </Button>
          </div>
        </div>
      </div>

      {isError ? (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="flex items-center justify-between py-5">
            <p className="text-sm text-red-700">Failed to load dashboard metrics.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <section aria-label="Key performance indicators" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Total Revenue</CardDescription>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(data.kpis.totalRevenue)}
                </p>
                <p className="mt-1 text-xs text-emerald-700">+8.4% vs prior period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Total Visits</CardDescription>
                <UserCheck className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {data.kpis.totalVisits.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Across 3 active branches</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>No-Show Rate</CardDescription>
                <Activity className="h-4 w-4 text-amber-600" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{data.kpis.noShowRate}%</p>
                <p className="mt-1 text-xs text-muted-foreground">Target &lt; 5.0%</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Avg. Wait Time</CardDescription>
                <Clock className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{data.kpis.avgWaitMinutes} min</p>
                <p className="mt-1 text-xs text-emerald-700">-2 min faster than target</p>
              </CardContent>
            </Card>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Branch</CardTitle>
                <CardDescription>Actual revenue compared against branch target</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueByBranch}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="branch" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue (SAR)" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="target" name="Target (SAR)" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Visits by Hour</CardTitle>
                <CardDescription>Hourly clinic check-in volume</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.visitsByHour}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="hour" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="visits"
                      name="Visits"
                      stroke="#0f766e"
                      fill="#ccfbf1"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Treatment Mix</CardTitle>
                <CardDescription>Share of completed clinical encounters by specialty</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.treatmentMix}
                      dataKey="count"
                      nameKey="treatment"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {data.treatmentMix.map((entry, idx) => (
                        <Cell key={entry.treatment} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
