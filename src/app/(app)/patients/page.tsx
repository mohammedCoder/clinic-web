import { PatientsClient } from "@/components/patients/patients-client";
import { serverApiGet } from "@/lib/server-api";
import type { PatientPage } from "@/types/domain";

export const metadata = {
  title: "Patients",
};

export default async function PatientsPage() {
  const result = await serverApiGet<PatientPage>("/api/v1/patients?page=0&size=5&sortBy=fullName&sortDir=asc");
  return <PatientsClient initialData={result.ok ? result.data : null} />;
}
