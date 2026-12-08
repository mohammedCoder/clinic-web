import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PatientsClient } from "./patients-client";
import type { PatientPage } from "@/types/domain";

const samplePage: PatientPage = {
  items: [
    {
      id: "pat-1",
      mrn: "MRN-1001",
      fullName: "Nadia Al-Harbi",
      email: "nadia@example.com",
      phone: "+966 50 112 3344",
      dateOfBirth: "1989-04-12",
      gender: "FEMALE",
      branch: "Riyadh Central",
      lastVisit: "2026-12-01",
    },
  ],
  total: 1,
  page: 0,
  size: 5,
  totalPages: 1,
};

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("PatientsClient", () => {
  it("renders initial patients and validates new patient form", async () => {
    const user = userEvent.setup();
    renderWithQuery(<PatientsClient initialData={samplePage} />);

    expect(screen.getByText("Nadia Al-Harbi")).toBeInTheDocument();
    expect(screen.getByText("MRN-1001")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /new patient/i }));
    await user.click(screen.getByRole("button", { name: /create patient/i }));

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
  });
});
