"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { Patient, PatientInput } from "@/types/domain";

const patientSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(7, "Enter a valid phone number"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  branch: z.string().min(2, "Branch is required"),
});

interface PatientFormDialogProps {
  open: boolean;
  onClose: () => void;
  patient: Patient | null;
  onSave: (values: PatientInput, existingId?: string) => Promise<void>;
}

export function PatientFormDialog({ open, onClose, patient, onSave }: PatientFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      fullName: patient?.fullName ?? "",
      email: patient?.email ?? "",
      phone: patient?.phone ?? "",
      dateOfBirth: patient?.dateOfBirth ?? "1990-01-01",
      gender: patient?.gender ?? "FEMALE",
      branch: patient?.branch ?? "Riyadh Central",
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        fullName: patient?.fullName ?? "",
        email: patient?.email ?? "",
        phone: patient?.phone ?? "",
        dateOfBirth: patient?.dateOfBirth ?? "1990-01-01",
        gender: patient?.gender ?? "FEMALE",
        branch: patient?.branch ?? "Riyadh Central",
      });
    }
  }, [open, patient, reset]);

  const submitHandler = async (values: PatientInput) => {
    await onSave(values, patient?.id);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={patient ? "Edit Patient" : "New Patient"}
      description={
        patient
          ? `Updating medical record ${patient.mrn}`
          : "Register a new patient in the clinic directory"
      }
    >
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4" noValidate>
        <div className="space-y-1.5 text-start">
          <Label htmlFor="patient-fullName">Full Name</Label>
          <Input id="patient-fullName" {...register("fullName")} />
          {errors.fullName ? (
            <p className="text-xs text-destructive">{errors.fullName.message}</p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 text-start">
            <Label htmlFor="patient-email">Email</Label>
            <Input id="patient-email" type="email" {...register("email")} />
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5 text-start">
            <Label htmlFor="patient-phone">Phone</Label>
            <Input id="patient-phone" {...register("phone")} />
            {errors.phone ? (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 text-start">
            <Label htmlFor="patient-dob">Date of Birth</Label>
            <Input id="patient-dob" type="date" {...register("dateOfBirth")} />
            {errors.dateOfBirth ? (
              <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5 text-start">
            <Label htmlFor="patient-gender">Gender</Label>
            <Select id="patient-gender" {...register("gender")}>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
              <option value="OTHER">Other</option>
            </Select>
          </div>
          <div className="space-y-1.5 text-start">
            <Label htmlFor="patient-branch">Branch</Label>
            <Select id="patient-branch" {...register("branch")}>
              <option value="Riyadh Central">Riyadh Central</option>
              <option value="Jeddah North">Jeddah North</option>
              <option value="Dammam Bay">Dammam Bay</option>
            </Select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : patient ? "Save changes" : "Create patient"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
