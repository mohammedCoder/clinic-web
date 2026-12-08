import type { Appointment } from "@/types/domain";

/** Returns 7 ISO YYYY-MM-DD dates for the week containing `anchorDate` (Sunday-Saturday). */
export function getWeekDays(anchorDate: string): string[] {
  const anchor = new Date(`${anchorDate}T00:00:00Z`);
  const dayOfWeek = anchor.getUTCDay();
  const sunday = new Date(anchor);
  sunday.setUTCDate(anchor.getUTCDate() - dayOfWeek);

  return Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(sunday);
    d.setUTCDate(sunday.getUTCDate() + idx);
    return d.toISOString().slice(0, 10);
  });
}

/** Shifts an ISO YYYY-MM-DD date by `deltaDays` days. */
export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

/** Filters appointments occurring on `isoDate` and sorts them chronologically. */
export function filterAppointmentsForDay(
  appointments: readonly Appointment[],
  isoDate: string
): Appointment[] {
  return appointments
    .filter((apt) => apt.startTime.slice(0, 10) === isoDate)
    .slice()
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}
