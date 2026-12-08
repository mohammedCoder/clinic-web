"use client";

import * as React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Download, FileBarChart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiDownloadBlob, apiGet, apiPost } from "@/lib/api-client";
import type { ReportJob, ReportRequest } from "@/types/domain";

const reportSchema = z.object({
  type: z.enum(["REVENUE_SUMMARY", "PATIENT_VISITS", "OUTSTANDING_BILLING"]),
  format: z.enum(["PDF", "EXCEL"]),
  from: z.string().min(1, "Start date is required"),
  to: z.string().min(1, "End date is required"),
  branch: z.string().optional(),
});

function ReportJobRow({ job: initialJob }: { job: ReportJob }) {
  const { data: job = initialJob } = useQuery({
    queryKey: ["report-job", initialJob.jobId],
    queryFn: async () => {
      const res = await apiGet<ReportJob>(`/reports/${initialJob.jobId}`);
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    initialData: initialJob,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "QUEUED" || status === "PROCESSING" ? 1000 : false;
    },
  });

  const handleDownload = async () => {
    const res = await apiDownloadBlob(`/reports/${job.jobId}/download`);
    if (!res.ok) {
      toast.error(res.error.message);
      return;
    }
    const ext = job.format === "EXCEL" ? "xlsx" : "pdf";
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${job.type.toLowerCase()}-${job.jobId}.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1 text-start">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{job.type.replaceAll("_", " ")}</span>
          <Badge variant="outline">{job.format}</Badge>
          <Badge
            variant={
              job.status === "READY"
                ? "success"
                : job.status === "FAILED"
                  ? "destructive"
                  : "warning"
            }
          >
            {job.status}
          </Badge>
        </div>
        <div
          role="progressbar"
          aria-valuenow={job.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Report ${job.jobId} progress`}
          className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${job.progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">{job.progress}% complete</p>
      </div>

      {job.status === "READY" ? (
        <Button size="sm" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          <span>Download {job.format}</span>
        </Button>
      ) : (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Generating...</span>
        </div>
      )}
    </div>
  );
}

export function ReportsClient() {
  const [jobs, setJobs] = React.useState<ReportJob[]>([]);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ReportRequest>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      type: "REVENUE_SUMMARY",
      format: "PDF",
      from: "2026-11-01",
      to: "2026-12-08",
      branch: "ALL",
    },
  });

  const createJobMutation = useMutation({
    mutationFn: async (values: ReportRequest) => {
      const res = await apiPost<ReportJob>("/reports", values);
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: (job) => {
      setJobs((prev) => [job, ...prev]);
      toast.success("Report generation queued");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return (
    <div className="space-y-6">
      <div className="text-start">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Build custom PDF or Excel exports with live background job tracking
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Builder</CardTitle>
          <CardDescription>Select report type, date range, branch, and export format</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((values) => createJobMutation.mutateAsync(values))}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="space-y-1.5 text-start">
              <Label htmlFor="rep-type">Report Type</Label>
              <Select id="rep-type" {...register("type")}>
                <option value="REVENUE_SUMMARY">Revenue Summary</option>
                <option value="PATIENT_VISITS">Patient Visits</option>
                <option value="OUTSTANDING_BILLING">Outstanding Billing</option>
              </Select>
            </div>

            <div className="space-y-1.5 text-start">
              <Label htmlFor="rep-format">Format</Label>
              <Select id="rep-format" {...register("format")}>
                <option value="PDF">PDF</option>
                <option value="EXCEL">Excel (.xlsx)</option>
              </Select>
            </div>

            <div className="space-y-1.5 text-start">
              <Label htmlFor="rep-from">From</Label>
              <Input id="rep-from" type="date" {...register("from")} />
            </div>

            <div className="space-y-1.5 text-start">
              <Label htmlFor="rep-to">To</Label>
              <Input id="rep-to" type="date" {...register("to")} />
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || createJobMutation.isPending}
              >
                Generate Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Export Queue</h2>
        {jobs.length === 0 ? (
          <EmptyState
            icon={<FileBarChart className="h-10 w-10" />}
            title="No reports generated yet"
            description="Submit the report builder above to queue a new PDF or Excel export."
          />
        ) : (
          jobs.map((job) => <ReportJobRow key={job.jobId} job={job} />)
        )}
      </div>
    </div>
  );
}
