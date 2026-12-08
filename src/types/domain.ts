import type { components } from "@/types/api";

export type Role = components["schemas"]["Role"];
export type LoginRequest = components["schemas"]["LoginRequest"];
export type RefreshRequest = components["schemas"]["RefreshRequest"];
export type UserSummary = components["schemas"]["UserSummary"];
export type CreateUserInput = components["schemas"]["CreateUserInput"];
export type AuthResponse = components["schemas"]["AuthResponse"];

export type DashboardKpi = components["schemas"]["DashboardKpi"];
export type BranchRevenuePoint = components["schemas"]["BranchRevenuePoint"];
export type HourlyVisitPoint = components["schemas"]["HourlyVisitPoint"];
export type TreatmentMixPoint = components["schemas"]["TreatmentMixPoint"];
export type DashboardResponse = components["schemas"]["DashboardResponse"];

export type Patient = components["schemas"]["Patient"];
export type PatientInput = components["schemas"]["PatientInput"];
export type PatientPage = components["schemas"]["PatientPage"];

export type Appointment = components["schemas"]["Appointment"];
export type AppointmentInput = components["schemas"]["AppointmentInput"];

export type InvoiceLineItem = components["schemas"]["InvoiceLineItem"];
export type Invoice = components["schemas"]["Invoice"];

export type ReportRequest = components["schemas"]["ReportRequest"];
export type ReportJob = components["schemas"]["ReportJob"];

export type AuditLogEntry = components["schemas"]["AuditLogEntry"];
export type ApiErrorPayload = components["schemas"]["ApiErrorPayload"];
