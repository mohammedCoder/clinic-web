"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiGet, apiPost } from "@/lib/api-client";
import type { CreateUserInput, UserSummary } from "@/types/domain";

const createUserSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  role: z.enum(["ADMIN", "DOCTOR", "RECEPTIONIST", "BILLING"]),
  branch: z.string().min(2, "Branch is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function UsersClient({ initialUsers }: { initialUsers: UserSummary[] }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = React.useState(false);

  const { data: users = initialUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await apiGet<UserSummary[]>("/admin/users");
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    initialData: initialUsers.length > 0 ? initialUsers : undefined,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "DOCTOR",
      branch: "Riyadh Central",
      password: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateUserInput) => {
      const res = await apiPost<UserSummary>("/admin/users", values);
      if (!res.ok) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Staff user created");
      setOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-start">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">User Management</h1>
          <p className="text-sm text-muted-foreground">
            Admin-only staff directory and role assignments
          </p>
        </div>

        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Staff User</span>
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="text-muted-foreground">{u.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{u.role}</Badge>
                </TableCell>
                <TableCell>{u.branch}</TableCell>
                <TableCell>
                  <Badge variant={u.active ? "success" : "outline"}>
                    {u.active ? "ACTIVE" : "INACTIVE"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} title="Create Staff User">
        <form
          onSubmit={handleSubmit((values) => createMutation.mutateAsync(values))}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5 text-start">
            <Label htmlFor="user-name">Name</Label>
            <Input id="user-name" {...register("name")} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>
          <div className="space-y-1.5 text-start">
            <Label htmlFor="user-email">Email</Label>
            <Input id="user-email" type="email" {...register("email")} />
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 text-start">
              <Label htmlFor="user-role">Role</Label>
              <Select id="user-role" {...register("role")}>
                <option value="ADMIN">ADMIN</option>
                <option value="DOCTOR">DOCTOR</option>
                <option value="RECEPTIONIST">RECEPTIONIST</option>
                <option value="BILLING">BILLING</option>
              </Select>
            </div>
            <div className="space-y-1.5 text-start">
              <Label htmlFor="user-branch">Branch</Label>
              <Select id="user-branch" {...register("branch")}>
                <option value="Riyadh Central">Riyadh Central</option>
                <option value="Jeddah North">Jeddah North</option>
                <option value="Dammam Bay">Dammam Bay</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5 text-start">
            <Label htmlFor="user-password">Temporary Password</Label>
            <Input id="user-password" type="password" {...register("password")} />
            {errors.password ? (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            ) : null}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || createMutation.isPending}>
              Create User
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
