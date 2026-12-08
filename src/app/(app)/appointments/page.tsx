import { AppointmentsClient } from "@/components/appointments/appointments-client";
import { serverApiGet } from "@/lib/server-api";
import type { Appointment, PatientPage } from "@/types/domain";

export const metadata = {
  title: "Appointments",
};

export default async function AppointmentsPage() {
  const initialDate = "2026-12-08";
  const [aptResult, patientResult] = await Promise.all([
    serverApiGet<Appointment[]>("/api/v1/appointments?start=2026-12-06T00:00:00&end=2026-12-12T23:59:59"),
    serverApiGet<PatientPage>("/api/v1/patients?page=0&size=20"),
  ]);

  return (
    <AppointmentsClient
      initialAppointments={aptResult.ok ? aptResult.data : []}
      patients={patientResult.ok ? patientResult.data.items : []}
      initialDate={initialDate}
    />
  );
}
