import { describe, expect, it } from "vitest";
import { filterAppointmentsForDay, getWeekDays, shiftIsoDate } from "./calendar-utils";
import type { Appointment } from "@/types/domain";

describe("calendar-utils", () => {
  it("computes 7 days for the week containing a given date", () => {
    const days = getWeekDays("2026-12-08");
    expect(days).toHaveLength(7);
    expect(days[0]).toBe("2026-12-06");
    expect(days[6]).toBe("2026-12-12");
  });

  it("shifts ISO dates cleanly", () => {
    expect(shiftIsoDate("2026-12-08", 7)).toBe("2026-12-15");
    expect(shiftIsoDate("2026-12-08", -1)).toBe("2026-12-07");
  });

  it("filters and sorts appointments for a specific day", () => {
    const list: Appointment[] = [
      {
        id: "2",
        patientId: "p2",
        patientName: "B",
        doctorName: "Dr",
        branch: "Riyadh",
        treatment: "Checkup",
        startTime: "2026-12-08T14:00:00",
        endTime: "2026-12-08T14:30:00",
        status: "SCHEDULED",
      },
      {
        id: "1",
        patientId: "p1",
        patientName: "A",
        doctorName: "Dr",
        branch: "Riyadh",
        treatment: "Consult",
        startTime: "2026-12-08T09:00:00",
        endTime: "2026-12-08T09:30:00",
        status: "CHECKED_IN",
      },
      {
        id: "3",
        patientId: "p3",
        patientName: "C",
        doctorName: "Dr",
        branch: "Riyadh",
        treatment: "Dental",
        startTime: "2026-12-09T10:00:00",
        endTime: "2026-12-09T10:30:00",
        status: "SCHEDULED",
      },
    ];

    const dec8 = filterAppointmentsForDay(list, "2026-12-08");
    expect(dec8.map((a) => a.id)).toEqual(["1", "2"]);
  });
});
