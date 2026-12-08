import type {
  Appointment,
  AppointmentInput,
  AuditLogEntry,
  AuthResponse,
  CreateUserInput,
  DashboardResponse,
  Invoice,
  Patient,
  PatientInput,
  ReportJob,
  ReportRequest,
  UserSummary,
} from "@/types/domain";

const MOCK_USERS: UserSummary[] = [
  {
    id: "u-admin",
    name: "Dr. Layla Al-Mansoor",
    email: "admin@clinic.local",
    role: "ADMIN",
    branch: "Riyadh Central",
    active: true,
  },
  {
    id: "u-doctor",
    name: "Dr. Omar Haddad",
    email: "doctor@clinic.local",
    role: "DOCTOR",
    branch: "Riyadh Central",
    active: true,
  },
  {
    id: "u-reception",
    name: "Sara Al-Qahtani",
    email: "reception@clinic.local",
    role: "RECEPTIONIST",
    branch: "Jeddah North",
    active: true,
  },
  {
    id: "u-billing",
    name: "Tariq Nasser",
    email: "billing@clinic.local",
    role: "BILLING",
    branch: "Dammam Bay",
    active: true,
  },
];

const patientsStore: Patient[] = [
  {
    id: "pat-1",
    mrn: "MRN-1001",
    fullName: "Nadia Al-Harbi",
    email: "nadia.harbi@example.com",
    phone: "+966 50 112 3344",
    dateOfBirth: "1989-04-12",
    gender: "FEMALE",
    branch: "Riyadh Central",
    lastVisit: "2026-12-01",
  },
  {
    id: "pat-2",
    mrn: "MRN-1002",
    fullName: "Faisal Al-Zahrani",
    email: "faisal.z@example.com",
    phone: "+966 55 889 2211",
    dateOfBirth: "1978-09-23",
    gender: "MALE",
    branch: "Jeddah North",
    lastVisit: "2026-12-04",
  },
  {
    id: "pat-3",
    mrn: "MRN-1003",
    fullName: "Huda Al-Dosari",
    email: "huda.d@example.com",
    phone: "+966 54 776 9087",
    dateOfBirth: "1995-01-17",
    gender: "FEMALE",
    branch: "Dammam Bay",
    lastVisit: "2026-12-05",
  },
  {
    id: "pat-4",
    mrn: "MRN-1004",
    fullName: "Khalid Al-Mutairi",
    email: "khalid.m@example.com",
    phone: "+966 56 321 4455",
    dateOfBirth: "1983-11-30",
    gender: "MALE",
    branch: "Riyadh Central",
    lastVisit: "2026-12-06",
  },
  {
    id: "pat-5",
    mrn: "MRN-1005",
    fullName: "Maha Al-Subaie",
    email: "maha.s@example.com",
    phone: "+966 53 908 1122",
    dateOfBirth: "1991-06-08",
    gender: "FEMALE",
    branch: "Jeddah North",
    lastVisit: "2026-12-07",
  },
  {
    id: "pat-6",
    mrn: "MRN-1006",
    fullName: "Yousef Al-Ghamdi",
    email: "yousef.g@example.com",
    phone: "+966 50 654 7788",
    dateOfBirth: "1972-03-19",
    gender: "MALE",
    branch: "Dammam Bay",
    lastVisit: "2026-12-07",
  },
];

const appointmentsStore: Appointment[] = [
  {
    id: "apt-1",
    patientId: "pat-1",
    patientName: "Nadia Al-Harbi",
    doctorName: "Dr. Omar Haddad",
    branch: "Riyadh Central",
    treatment: "Cardiology Follow-up",
    startTime: "2026-12-08T09:00:00",
    endTime: "2026-12-08T09:30:00",
    status: "CHECKED_IN",
  },
  {
    id: "apt-2",
    patientId: "pat-2",
    patientName: "Faisal Al-Zahrani",
    doctorName: "Dr. Omar Haddad",
    branch: "Riyadh Central",
    treatment: "General Consultation",
    startTime: "2026-12-08T10:30:00",
    endTime: "2026-12-08T11:00:00",
    status: "SCHEDULED",
  },
  {
    id: "apt-3",
    patientId: "pat-3",
    patientName: "Huda Al-Dosari",
    doctorName: "Dr. Reem Al-Otaibi",
    branch: "Dammam Bay",
    treatment: "Dental Cleaning",
    startTime: "2026-12-09T11:00:00",
    endTime: "2026-12-09T11:45:00",
    status: "SCHEDULED",
  },
  {
    id: "apt-4",
    patientId: "pat-4",
    patientName: "Khalid Al-Mutairi",
    doctorName: "Dr. Omar Haddad",
    branch: "Riyadh Central",
    treatment: "Lab Diagnostics",
    startTime: "2026-12-10T14:00:00",
    endTime: "2026-12-10T14:30:00",
    status: "COMPLETED",
  },
];

const invoicesStore: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV-2026-0412",
    patientName: "Nadia Al-Harbi",
    branch: "Riyadh Central",
    issuedAt: "2026-12-01",
    dueAt: "2026-12-15",
    status: "PAID",
    subtotal: 420,
    tax: 63,
    total: 483,
    items: [
      { id: "li-1", description: "Cardiology Consultation", quantity: 1, unitPrice: 300, total: 300 },
      { id: "li-2", description: "ECG Panel", quantity: 1, unitPrice: 120, total: 120 },
    ],
  },
  {
    id: "inv-2",
    invoiceNumber: "INV-2026-0413",
    patientName: "Faisal Al-Zahrani",
    branch: "Jeddah North",
    issuedAt: "2026-12-04",
    dueAt: "2026-12-18",
    status: "PENDING",
    subtotal: 250,
    tax: 37.5,
    total: 287.5,
    items: [
      { id: "li-3", description: "General Consultation", quantity: 1, unitPrice: 250, total: 250 },
    ],
  },
  {
    id: "inv-3",
    invoiceNumber: "INV-2026-0398",
    patientName: "Huda Al-Dosari",
    branch: "Dammam Bay",
    issuedAt: "2026-11-18",
    dueAt: "2026-12-02",
    status: "OVERDUE",
    subtotal: 600,
    tax: 90,
    total: 690,
    items: [
      { id: "li-4", description: "Dental Restoration", quantity: 2, unitPrice: 300, total: 600 },
    ],
  },
];

const reportsStore = new Map<string, { job: ReportJob; polls: number }>();

const auditLogsStore: AuditLogEntry[] = [
  {
    id: "aud-1",
    timestamp: "2026-12-08T08:42:10Z",
    actorEmail: "admin@clinic.local",
    actorRole: "ADMIN",
    action: "USER_ROLE_UPDATED",
    resource: "user:u-billing",
    ipAddress: "10.24.1.18",
  },
  {
    id: "aud-2",
    timestamp: "2026-12-08T09:15:02Z",
    actorEmail: "reception@clinic.local",
    actorRole: "RECEPTIONIST",
    action: "PATIENT_CREATED",
    resource: "patient:pat-6",
    ipAddress: "10.24.2.45",
  },
  {
    id: "aud-3",
    timestamp: "2026-12-08T10:03:49Z",
    actorEmail: "billing@clinic.local",
    actorRole: "BILLING",
    action: "INVOICE_PDF_EXPORTED",
    resource: "invoice:inv-1",
    ipAddress: "10.24.3.11",
  },
];

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function mockBackendFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = new URL(path, "http://localhost:8080");
  const method = (init?.method ?? "GET").toUpperCase();
  const body =
    typeof init?.body === "string" && init.body.length > 0 ? JSON.parse(init.body) : undefined;

  if (url.pathname === "/api/v1/auth/login" && method === "POST") {
    const email = String(body?.email ?? "").toLowerCase();
    const user = MOCK_USERS.find((u) => u.email === email);
    if (!user || !body?.password) {
      return jsonResponse({ code: "INVALID_CREDENTIALS", message: "Invalid email or password" }, 401);
    }
    const payload: AuthResponse = {
      accessToken: `mock-access-${user.role.toLowerCase()}`,
      refreshToken: `mock-refresh-${user.role.toLowerCase()}`,
      user,
    };
    return jsonResponse(payload, 200);
  }

  if (url.pathname === "/api/v1/auth/refresh" && method === "POST") {
    const token = String(body?.refreshToken ?? "");
    const roleKey = token.replace("mock-refresh-", "").toUpperCase();
    const user = MOCK_USERS.find((u) => u.role === roleKey) ?? MOCK_USERS[0];
    return jsonResponse(
      {
        accessToken: `mock-access-${user.role.toLowerCase()}`,
        refreshToken: `mock-refresh-${user.role.toLowerCase()}`,
        user,
      },
      200
    );
  }

  if (url.pathname === "/api/v1/dashboard" && method === "GET") {
    const from = url.searchParams.get("from") ?? "2026-11-01";
    const scale = from.endsWith("01") ? 1 : 0.85;
    const dashboard: DashboardResponse = {
      kpis: {
        totalRevenue: Math.round(148500 * scale),
        totalVisits: Math.round(1284 * scale),
        noShowRate: 4.2,
        avgWaitMinutes: 11,
      },
      revenueByBranch: [
        { branch: "Riyadh Central", revenue: Math.round(68400 * scale), target: 65000 },
        { branch: "Jeddah North", revenue: Math.round(47200 * scale), target: 50000 },
        { branch: "Dammam Bay", revenue: Math.round(32900 * scale), target: 32000 },
      ],
      visitsByHour: [
        { hour: "08:00", visits: 14 },
        { hour: "10:00", visits: 29 },
        { hour: "12:00", visits: 24 },
        { hour: "14:00", visits: 31 },
        { hour: "16:00", visits: 27 },
        { hour: "18:00", visits: 18 },
      ],
      treatmentMix: [
        { treatment: "General Consultation", count: 520, percentage: 41 },
        { treatment: "Cardiology", count: 310, percentage: 24 },
        { treatment: "Dental Care", count: 265, percentage: 21 },
        { treatment: "Diagnostics", count: 189, percentage: 14 },
      ],
    };
    return jsonResponse(dashboard, 200);
  }

  if (url.pathname === "/api/v1/patients" && method === "GET") {
    const page = Number(url.searchParams.get("page") ?? "0");
    const size = Number(url.searchParams.get("size") ?? "5");
    const search = (url.searchParams.get("search") ?? "").toLowerCase().trim();
    const sortBy = (url.searchParams.get("sortBy") ?? "fullName") as keyof Patient;
    const sortDir = url.searchParams.get("sortDir") === "desc" ? -1 : 1;

    const filtered = patientsStore
      .filter(
        (p) =>
          !search ||
          p.fullName.toLowerCase().includes(search) ||
          p.mrn.toLowerCase().includes(search) ||
          p.email.toLowerCase().includes(search)
      )
      .sort((a, b) => String(a[sortBy]).localeCompare(String(b[sortBy])) * sortDir);

    const start = page * size;
    const items = filtered.slice(start, start + size);
    return jsonResponse({
      items,
      total: filtered.length,
      page,
      size,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    });
  }

  if (url.pathname === "/api/v1/patients" && method === "POST") {
    const input = body as PatientInput;
    const created: Patient = {
      id: `pat-${Date.now()}`,
      mrn: `MRN-${1000 + patientsStore.length + 1}`,
      ...input,
      lastVisit: "2026-12-08",
    };
    patientsStore.unshift(created);
    return jsonResponse(created, 201);
  }

  if (url.pathname.startsWith("/api/v1/patients/") && method === "PUT") {
    const id = url.pathname.split("/").pop() ?? "";
    const idx = patientsStore.findIndex((p) => p.id === id);
    if (idx === -1) {
      return jsonResponse({ code: "NOT_FOUND", message: "Patient not found" }, 404);
    }
    const updated: Patient = { ...patientsStore[idx], ...(body as PatientInput) };
    patientsStore[idx] = updated;
    return jsonResponse(updated, 200);
  }

  if (url.pathname === "/api/v1/appointments" && method === "GET") {
    return jsonResponse(appointmentsStore, 200);
  }

  if (url.pathname === "/api/v1/appointments" && method === "POST") {
    const input = body as AppointmentInput;
    const reqStart = new Date(input.startTime).getTime();
    const reqEnd = new Date(input.endTime).getTime();

    const conflict = appointmentsStore.find((apt) => {
      if (apt.doctorName !== input.doctorName || apt.status === "CANCELLED") return false;
      const aptStart = new Date(apt.startTime).getTime();
      const aptEnd = new Date(apt.endTime).getTime();
      return reqStart < aptEnd && reqEnd > aptStart;
    });

    if (conflict) {
      return jsonResponse(
        {
          code: "APPOINTMENT_CONFLICT",
          message: `${input.doctorName} already has a booking (${conflict.patientName}) during this time slot.`,
        },
        409
      );
    }

    const patient = patientsStore.find((p) => p.id === input.patientId);
    const created: Appointment = {
      id: `apt-${Date.now()}`,
      patientId: input.patientId,
      patientName: patient?.fullName ?? "Walk-in Patient",
      doctorName: input.doctorName,
      branch: input.branch,
      treatment: input.treatment,
      startTime: input.startTime,
      endTime: input.endTime,
      status: "SCHEDULED",
    };
    appointmentsStore.push(created);
    return jsonResponse(created, 201);
  }

  if (url.pathname === "/api/v1/invoices" && method === "GET") {
    return jsonResponse(invoicesStore, 200);
  }

  if (url.pathname.match(/^\/api\/v1\/invoices\/[^/]+\/pdf$/) && method === "GET") {
    const pdfContent = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n%%EOF\n`;
    return new Response(pdfContent, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="invoice.pdf"',
      },
    });
  }

  if (url.pathname.startsWith("/api/v1/invoices/") && method === "GET") {
    const id = url.pathname.split("/").pop() ?? "";
    const invoice = invoicesStore.find((inv) => inv.id === id);
    return invoice
      ? jsonResponse(invoice, 200)
      : jsonResponse({ code: "NOT_FOUND", message: "Invoice not found" }, 404);
  }

  if (url.pathname === "/api/v1/reports" && method === "POST") {
    const req = body as ReportRequest;
    const jobId = `rep-${Date.now()}`;
    const job: ReportJob = {
      jobId,
      type: req.type,
      format: req.format,
      status: "QUEUED",
      progress: 15,
      createdAt: new Date().toISOString(),
    };
    reportsStore.set(jobId, { job, polls: 0 });
    return jsonResponse(job, 202);
  }

  if (url.pathname.match(/^\/api\/v1\/reports\/[^/]+\/download$/) && method === "GET") {
    return new Response("ClinicCare Report Export\nGenerated successfully.\n", {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": 'attachment; filename="clinic-report.pdf"',
      },
    });
  }

  if (url.pathname.startsWith("/api/v1/reports/") && method === "GET") {
    const jobId = url.pathname.split("/").pop() ?? "";
    const entry = reportsStore.get(jobId);
    if (!entry) {
      return jsonResponse({ code: "NOT_FOUND", message: "Report job not found" }, 404);
    }
    entry.polls += 1;
    if (entry.polls === 1) {
      entry.job = { ...entry.job, status: "PROCESSING", progress: 60 };
    } else {
      entry.job = {
        ...entry.job,
        status: "READY",
        progress: 100,
        downloadUrl: `/api/v1/reports/${jobId}/download`,
      };
    }
    return jsonResponse(entry.job, 200);
  }

  if (url.pathname === "/api/v1/admin/users" && method === "GET") {
    return jsonResponse(MOCK_USERS, 200);
  }

  if (url.pathname === "/api/v1/admin/users" && method === "POST") {
    const input = body as CreateUserInput;
    const created: UserSummary = {
      id: `u-${Date.now()}`,
      name: input.name,
      email: input.email,
      role: input.role,
      branch: input.branch,
      active: true,
    };
    MOCK_USERS.push(created);
    return jsonResponse(created, 201);
  }

  if (url.pathname === "/api/v1/admin/audit-logs" && method === "GET") {
    return jsonResponse(auditLogsStore, 200);
  }

  return jsonResponse({ code: "NOT_FOUND", message: `No mock handler for ${method} ${url.pathname}` }, 404);
}
