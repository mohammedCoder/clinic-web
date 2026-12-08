"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpDown, Pencil, Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { PatientFormDialog } from "@/components/patients/patient-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiGet, apiPost, apiPut } from "@/lib/api-client";
import type { Patient, PatientInput, PatientPage } from "@/types/domain";

type SortColumn = "fullName" | "mrn" | "branch" | "lastVisit";

interface PatientsClientProps {
  initialData: PatientPage | null;
}

export function PatientsClient({ initialData }: PatientsClientProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = React.useState(0);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortColumn>("fullName");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingPatient, setEditingPatient] = React.useState<Patient | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isDefaultQuery =
    page === 0 && search === "" && sortBy === "fullName" && sortDir === "asc";

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["patients", page, search, sortBy, sortDir],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        size: "5",
        search,
        sortBy,
        sortDir,
      });
      const res = await apiGet<PatientPage>(`/patients?${params.toString()}`);
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    initialData: isDefaultQuery && initialData ? initialData : undefined,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ values, id }: { values: PatientInput; id?: string }) => {
      const res = id
        ? await apiPut<Patient>(`/patients/${id}`, values)
        : await apiPost<Patient>("/patients", values);
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: (_, variables) => {
      toast.success(variables.id ? "Patient record updated" : "Patient registered");
      setDialogOpen(false);
      setEditingPatient(null);
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const toggleSort = (column: SortColumn) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-start">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Patients</h1>
          <p className="text-sm text-muted-foreground">
            Search, sort, and manage patient medical records
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingPatient(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>New Patient</span>
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search patients"
            placeholder="Search by name, MRN, or email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="ps-9"
          />
        </div>
      </div>

      {isError ? (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="flex items-center justify-between py-5">
            <p className="text-sm text-red-700">Failed to load patients.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10" />}
          title="No patients found"
          description={
            search
              ? `No patient records match "${search}". Try adjusting your search.`
              : "Register your first patient to get started."
          }
          action={
            search ? (
              <Button variant="outline" onClick={() => setSearchInput("")}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort("mrn")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
                  >
                    MRN <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort("fullName")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
                  >
                    Patient <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort("branch")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
                  >
                    Branch <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    type="button"
                    onClick={() => toggleSort("lastVisit")}
                    className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
                  >
                    Last Visit <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead className="text-end">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell className="font-mono text-xs">{patient.mrn}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{patient.fullName}</p>
                      <p className="text-xs text-muted-foreground">{patient.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{patient.phone}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{patient.branch}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {patient.lastVisit}
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${patient.fullName}`}
                      onClick={() => {
                        setEditingPatient(patient);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
            <p className="text-muted-foreground">
              Page {data.page + 1} of {data.totalPages} ({data.total} patients)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      <PatientFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingPatient(null);
        }}
        patient={editingPatient}
        onSave={async (values, id) => {
          await saveMutation.mutateAsync({ values, id });
        }}
      />
    </div>
  );
}
