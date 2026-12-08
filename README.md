# ClinicCare (`clinic-web`)

Modern, accessible, RTL/Arabic-ready frontend for a clinic management system consuming a Spring Boot REST API (`http://localhost:8080`, JWT auth, OpenAPI at `/v3/api-docs`).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers, `src/proxy.ts` middleware)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + shadcn/ui-style primitives with logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`)
- **Data & Forms:** TanStack Query, React Hook Form + Zod, Recharts
- **Auth:** Custom httpOnly JWT cookie flow (`/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`) + automatic `401` single-flight refresh in `src/lib/api-client.ts`
- **OpenAPI Types:** `openapi-typescript` generating `src/types/api.d.ts`
- **Testing & Quality:** Vitest, React Testing Library, Playwright, ESLint, Prettier, Husky, GitHub Actions

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env.local
   ```
   Ensure your Spring Boot backend is running on `http://localhost:8080`.

3. **Generate API types from OpenAPI:**
   ```bash
   npm run generate:types
   ```
   This fetches `OPENAPI_SPEC_URL` (`http://localhost:8080/v3/api-docs`) when available and falls back to `openapi/clinic-api.json`.

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit & component tests |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run generate:types` | Regenerate `src/types/api.d.ts` from OpenAPI spec |

## Routes & Role Access

- `/login` — Staff sign-in with role-based redirect (`ADMIN` → `/dashboard`, `DOCTOR` → `/appointments`, `RECEPTIONIST` → `/patients`, `BILLING` → `/billing`)
- `/dashboard` — KPI cards, Recharts visualizations (revenue by branch, visits by hour, treatment mix), date-range filter
- `/patients` — Paginated, sortable, searchable patient directory + create/edit modal
- `/appointments` — Week/day calendar view + booking modal with `409` conflict feedback
- `/billing` — Invoice list and itemized detail view + **Download PDF**
- `/reports` — Report builder (PDF/Excel), live async job progress polling, and download
- `/users`, `/audit-log` — Admin-only staff management and security audit trail

## Screenshots

> To capture fresh screenshots locally against the mock API, run `npx playwright test` (or start `CLINIC_MOCK_API=true npm run dev` and open `/dashboard` and `/appointments`).

- `docs/screenshots/dashboard.png` — Clinic Overview KPIs & Recharts
- `docs/screenshots/appointments.png` — Week/Day Calendar & Conflict Detection
