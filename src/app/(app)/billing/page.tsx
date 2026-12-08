import { BillingClient } from "@/components/billing/billing-client";
import { serverApiGet } from "@/lib/server-api";
import type { Invoice } from "@/types/domain";

export const metadata = {
  title: "Billing",
};

export default async function BillingPage() {
  const result = await serverApiGet<Invoice[]>("/api/v1/invoices");
  return <BillingClient initialInvoices={result.ok ? result.data : []} />;
}
