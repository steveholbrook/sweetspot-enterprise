import * as React from "react";
import { cn } from "@/lib/utils";

export function DropdownMenu({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="relative inline-block">
      <summary className="cursor-pointer list-none rounded-md border bg-background px-3 py-2 text-sm font-medium">{label}</summary>
      <div className="absolute right-0 z-20 mt-2 min-w-48 rounded-md border bg-background p-1 shadow-soft">{children}</div>
    </details>
  );
}

export function DropdownMenuItem({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-sm px-2 py-1.5 text-sm hover:bg-muted", className)} {...props} />;
}
