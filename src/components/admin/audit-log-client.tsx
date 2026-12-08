"use client";

import * as React from "react";
import { Search, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTimeShort } from "@/lib/formatters";
import type { AuditLogEntry } from "@/types/domain";

export function AuditLogClient({ entries }: { entries: AuditLogEntry[] }) {
  const [filter, setFilter] = React.useState("");

  const visibleEntries = React.useMemo(() => {
    const q = filter.toLowerCase().trim();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.actorEmail.toLowerCase().includes(q) ||
        e.action.toLowerCase().includes(q) ||
        e.resource.toLowerCase().includes(q)
    );
  }, [entries, filter]);

  return (
    <div className="space-y-6">
      <div className="text-start">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Audit Log</h1>
        <p className="text-sm text-muted-foreground">
          Immutable security and compliance trail across clinic operations
        </p>
      </div>

      <div className="relative w-full max-w-sm">
        <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Filter audit logs"
          placeholder="Filter by actor, action, or resource..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="ps-9"
        />
      </div>

      {visibleEntries.length === 0 ? (
        <EmptyState
          icon={<ShieldAlert className="h-10 w-10" />}
          title="No matching audit events"
          description="Try clearing the search filter to view all security events."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateTimeShort(entry.timestamp)}
                  </TableCell>
                  <TableCell className="font-medium">{entry.actorEmail}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{entry.actorRole}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {entry.resource}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {entry.ipAddress}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
