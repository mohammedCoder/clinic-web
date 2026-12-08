"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiDownloadBlob, apiGet } from "@/lib/api-client";
import { formatCurrencyExact } from "@/lib/formatters";
import type { Invoice } from "@/types/domain";

const STATUS_BADGE: Record<Invoice["status"], "success" | "warning" | "destructive"> = {
  PAID: "success",
  PENDING: "warning",
  OVERDUE: "destructive",
};

interface BillingClientProps {
  initialInvoices: Invoice[];
}

export function BillingClient({ initialInvoices }: BillingClientProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialInvoices[0]?.id ?? null
  );
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  const { data: invoices = initialInvoices, isLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const res = await apiGet<Invoice[]>("/invoices");
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    initialData: initialInvoices.length > 0 ? initialInvoices : undefined,
  });

  const selectedInvoice =
    invoices.find((inv) => inv.id === selectedId) ?? invoices[0] ?? null;

  const handleDownloadPdf = async (invoice: Invoice) => {
    setDownloadingId(invoice.id);
    const result = await apiDownloadBlob(`/invoices/${invoice.id}/pdf`);
    setDownloadingId(null);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }

    const url = URL.createObjectURL(result.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoice.invoiceNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${invoice.invoiceNumber}.pdf`);
  };

  if (isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="h-10 w-10" />}
        title="No invoices available"
        description="Invoices generated after patient checkouts will appear here."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-start">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Billing & Invoices</h1>
        <p className="text-sm text-muted-foreground">
          Review patient invoices, itemized charges, and export official PDFs
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
            <CardDescription>{invoices.length} recent billing statements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {invoices.map((invoice) => {
              const active = selectedInvoice?.id === invoice.id;
              return (
                <button
                  key={invoice.id}
                  type="button"
                  onClick={() => setSelectedId(invoice.id)}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-center justify-between rounded-lg border p-3 text-start transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {invoice.patientName}
                    </p>
                    <p className="text-xs text-muted-foreground">Due {invoice.dueAt}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrencyExact(invoice.total)}
                    </span>
                    <Badge variant={STATUS_BADGE[invoice.status]}>{invoice.status}</Badge>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          {selectedInvoice ? (
            <>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 border-b border-border">
                <div className="text-start">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <CardTitle>{selectedInvoice.invoiceNumber}</CardTitle>
                    <Badge variant={STATUS_BADGE[selectedInvoice.status]}>
                      {selectedInvoice.status}
                    </Badge>
                  </div>
                  <CardDescription className="mt-1">
                    {selectedInvoice.patientName} · {selectedInvoice.branch} · Issued{" "}
                    {selectedInvoice.issuedAt}
                  </CardDescription>
                </div>

                <Button
                  onClick={() => handleDownloadPdf(selectedInvoice)}
                  disabled={downloadingId === selectedInvoice.id}
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingId === selectedInvoice.id ? "Downloading..." : "Download PDF"}
                  </span>
                </Button>
              </CardHeader>

              <CardContent className="pt-5">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead className="text-end">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInvoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.description}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatCurrencyExact(item.unitPrice)}</TableCell>
                        <TableCell className="text-end">
                          {formatCurrencyExact(item.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="mt-6 flex flex-col items-end space-y-1.5 border-t border-border pt-4 text-sm">
                  <div className="flex w-56 justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatCurrencyExact(selectedInvoice.subtotal)}</span>
                  </div>
                  <div className="flex w-56 justify-between text-muted-foreground">
                    <span>VAT (15%)</span>
                    <span>{formatCurrencyExact(selectedInvoice.tax)}</span>
                  </div>
                  <div className="flex w-56 justify-between text-base font-bold text-foreground">
                    <span>Total</span>
                    <span>{formatCurrencyExact(selectedInvoice.total)}</span>
                  </div>
                </div>
              </CardContent>
            </>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
