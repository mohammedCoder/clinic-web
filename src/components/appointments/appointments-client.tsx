"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet, apiPost } from "@/lib/api-client";
import { filterAppointmentsForDay, getWeekDays, shiftIsoDate } from "@/lib/calendar-utils";
import { formatTimeOnly } from "@/lib/formatters";
import type { Appointment, AppointmentInput, Patient } from "@/types/domain";

const bookingSchema = z.object({
  patientId: z.string().min(1, "Select a patient"),
  doctorName: z.string().min(2, "Select a doctor"),
  branch: z.string().min(2, "Select a branch"),
  treatment: z.string().min(2, "Treatment is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
});

const STATUS_BADGE: Record<Appointment["status"], "default" | "success" | "warning" | "destructive"> = {
  SCHEDULED: "default",
  CHECKED_IN: "warning",
  COMPLETED: "success",
  CANCELLED: "destructive",
};

interface AppointmentsClientProps {
  initialAppointments: Appointment[];
  patients: Patient[];
  initialDate: string;
}

export function AppointmentsClient({
  initialAppointments,
  patients,
  initialDate,
}: AppointmentsClientProps) {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = React.useState<"week" | "day">("week");
  const [anchorDate, setAnchorDate] = React.useState(initialDate);
  const [bookingOpen, setBookingOpen] = React.useState(false);
  const [conflictMessage, setConflictMessage] = React.useState<string | null>(null);

  const days = React.useMemo(
    () => (viewMode === "week" ? getWeekDays(anchorDate) : [anchorDate]),
    [viewMode, anchorDate]
  );

  const rangeStart = `${days[0]}T00:00:00`;
  const rangeEnd = `${days[days.length - 1]}T23:59:59`;

  const { data: appointments = initialAppointments, isLoading } = useQuery({
    queryKey: ["appointments", rangeStart, rangeEnd],
    queryFn: async () => {
      const res = await apiGet<Appointment[]>(
        `/appointments?start=${encodeURIComponent(rangeStart)}&end=${encodeURIComponent(rangeEnd)}`
      );
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    initialData: anchorDate === initialDate ? initialAppointments : undefined,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      patientId: patients[0]?.id ?? "",
      doctorName: "Dr. Omar Haddad",
      branch: "Riyadh Central",
      treatment: "General Consultation",
      startTime: `${anchorDate}T09:00`,
      endTime: `${anchorDate}T09:30`,
    },
  });

  const bookMutation = useMutation({
    mutationFn: async (values: AppointmentInput) => {
      const res = await apiPost<Appointment>("/appointments", values);
      if (!res.ok) {
        const error = new Error(res.error.message) as Error & { status?: number };
        error.status = res.error.status;
        throw error;
      }
      return res.data;
    },
    onSuccess: () => {
      toast.success("Appointment booked");
      setConflictMessage(null);
      setBookingOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error: Error & { status?: number }) => {
      if (error.status === 409) {
        setConflictMessage(error.message);
      }
      toast.error(error.message);
    },
  });

  const stepDays = viewMode === "week" ? 7 : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-start">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Appointments</h1>
          <p className="text-sm text-muted-foreground">
            Week and day schedule with automatic conflict detection
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Calendar view" className="inline-flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "week"}
              onClick={() => setViewMode("week")}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                viewMode === "week" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Week
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "day"}
              onClick={() => setViewMode("day")}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                viewMode === "day" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              Day
            </button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous period"
              onClick={() => setAnchorDate((d) => shiftIsoDate(d, -stepDays))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAnchorDate(initialDate)}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next period"
              onClick={() => setAnchorDate((d) => shiftIsoDate(d, stepDays))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button
            onClick={() => {
              setConflictMessage(null);
              setBookingOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Book Appointment</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <div
          className={`grid gap-4 ${
            viewMode === "week" ? "md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7" : "grid-cols-1"
          }`}
        >
          {days.map((day) => {
            const dayItems = filterAppointmentsForDay(appointments, day);
            return (
              <Card key={day} className="flex flex-col">
                <CardHeader className="border-b border-border py-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span>{day}</span>
                    <Badge variant="outline">{dayItems.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 space-y-2.5 p-3">
                  {dayItems.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">No bookings</p>
                  ) : (
                    dayItems.map((apt) => (
                      <div
                        key={apt.id}
                        className="rounded-lg border border-border bg-muted/30 p-2.5 text-start"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {formatTimeOnly(apt.startTime)}–{formatTimeOnly(apt.endTime)}
                          </span>
                          <Badge variant={STATUS_BADGE[apt.status]}>{apt.status}</Badge>
                        </div>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          {apt.patientName}
                        </p>
                        <p className="text-xs text-muted-foreground">{apt.treatment}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{apt.doctorName}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-10 w-10" />}
          title="No appointments scheduled"
          description="Use the Book Appointment button to schedule a patient visit."
        />
      ) : null}

      <Dialog
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title="Book Appointment"
        description="Schedule a new clinical visit. Overlapping doctor slots will trigger a conflict alert."
      >
        <form
          onSubmit={handleSubmit((values) => bookMutation.mutateAsync(values))}
          className="space-y-4"
          noValidate
        >
          {conflictMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
            >
              <strong>Scheduling Conflict:</strong> {conflictMessage}
            </div>
          ) : null}

          <div className="space-y-1.5 text-start">
            <Label htmlFor="apt-patient">Patient</Label>
            <Select id="apt-patient" {...register("patientId")}>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.mrn})
                </option>
              ))}
            </Select>
            {errors.patientId ? (
              <p className="text-xs text-destructive">{errors.patientId.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 text-start">
              <Label htmlFor="apt-doctor">Doctor</Label>
              <Select id="apt-doctor" {...register("doctorName")}>
                <option value="Dr. Omar Haddad">Dr. Omar Haddad</option>
                <option value="Dr. Reem Al-Otaibi">Dr. Reem Al-Otaibi</option>
                <option value="Dr. Layla Al-Mansoor">Dr. Layla Al-Mansoor</option>
              </Select>
            </div>
            <div className="space-y-1.5 text-start">
              <Label htmlFor="apt-branch">Branch</Label>
              <Select id="apt-branch" {...register("branch")}>
                <option value="Riyadh Central">Riyadh Central</option>
                <option value="Jeddah North">Jeddah North</option>
                <option value="Dammam Bay">Dammam Bay</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5 text-start">
            <Label htmlFor="apt-treatment">Treatment</Label>
            <Input id="apt-treatment" {...register("treatment")} />
            {errors.treatment ? (
              <p className="text-xs text-destructive">{errors.treatment.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 text-start">
              <Label htmlFor="apt-start">Start Time</Label>
              <Input id="apt-start" type="datetime-local" {...register("startTime")} />
            </div>
            <div className="space-y-1.5 text-start">
              <Label htmlFor="apt-end">End Time</Label>
              <Input id="apt-end" type="datetime-local" {...register("endTime")} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || bookMutation.isPending}>
              {bookMutation.isPending ? "Booking..." : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
