import type { ReactNode } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

const adminNav = [
  ["Overview", "/admin"],
  ["Archetypes", "/admin/archetypes"],
  ["Assumptions", "/admin/assumptions"],
  ["Tariffs", "/admin/tariffs"],
  ["Audit", "/admin/audit"]
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <div className="mb-6 flex gap-2 overflow-x-auto rounded-lg border bg-card p-2">
        {adminNav.map(([label, href]) => (
          <Button key={href} variant="ghost" size="sm" asChild>
            <Link href={href}>{label}</Link>
          </Button>
        ))}
      </div>
      {children}
    </AppShell>
  );
}
