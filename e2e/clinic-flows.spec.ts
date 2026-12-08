import { expect, test } from "@playwright/test";

test.describe("ClinicCare E2E Flows", () => {
  test("Flow 1: Role-based login redirect and route protection", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("doctor@clinic.local");
    await page.getByLabel("Password").fill("clinic123");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/appointments/);
    await expect(page.getByRole("heading", { name: "Appointments" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Users" })).toHaveCount(0);

    // Doctor cannot access admin-only /users route
    await page.goto("/users");
    await expect(page).toHaveURL(/\/appointments/);
  });

  test("Flow 2: Admin dashboard, patient creation, and appointment 409 conflict feedback", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("admin@clinic.local");
    await page.getByLabel("Password").fill("clinic123");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: "Clinic Overview" })).toBeVisible();

    // Navigate to patients and create a patient
    await page.getByRole("link", { name: "Patients" }).click();
    await expect(page).toHaveURL(/\/patients/);
    await page.getByRole("button", { name: "New Patient" }).click();
    await page.getByLabel("Full Name").fill("Zaid Al-Harthy");
    await page.getByLabel("Email").fill("zaid@example.com");
    await page.getByLabel("Phone").fill("+966 50 999 8877");
    await page.getByRole("button", { name: "Create patient" }).click();
    await expect(page.getByText("Zaid Al-Harthy")).toBeVisible();

    // Navigate to appointments and trigger overlapping slot 409 conflict
    await page.getByRole("link", { name: "Appointments" }).click();
    await expect(page).toHaveURL(/\/appointments/);
    await page.getByRole("button", { name: "Book Appointment" }).click();
    await page.getByLabel("Start Time").fill("2026-12-08T09:00");
    await page.getByLabel("End Time").fill("2026-12-08T09:30");
    await page.getByRole("button", { name: "Confirm Booking" }).click();

    await expect(page.getByRole("alert")).toContainText("Scheduling Conflict");
  });
});
