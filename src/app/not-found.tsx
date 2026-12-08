import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you requested does not exist or you do not have permission to view it.
      </p>
      <Link href="/dashboard" className={buttonVariants({ className: "mt-6" })}>
        Go to Dashboard
      </Link>
    </div>
  );
}
