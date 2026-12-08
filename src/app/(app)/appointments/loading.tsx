import { Skeleton } from "@/components/ui/skeleton";

export default function AppointmentsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-9 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, idx) => (
          <Skeleton key={idx} className="h-72 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
