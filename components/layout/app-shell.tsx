import Link from "next/link";
import type { ReactNode } from "react";
import { BatteryCharging, BarChart3, Building2, FileText, Home, Settings, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/properties/demo-property/demand", label: "Demand", icon: BarChart3 },
  { href: "/properties/demo-property/supply", label: "Supply", icon: Sun },
  { href: "/properties/demo-property/battery", label: "Battery", icon: BatteryCharging },
  { href: "/properties/demo-property/proposal", label: "Proposal", icon: FileText },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">SS</span>
            <span>Sweet Spot</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <Button key={item.href} variant="ghost" size="sm" asChild>
                <Link href={item.href} className="flex items-center gap-2">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </Button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <DropdownMenu label="Demo user">
              <DropdownMenuItem>Homeowner</DropdownMenuItem>
              <DropdownMenuItem>Consultant</DropdownMenuItem>
              <DropdownMenuItem>Admin tools enabled in demo mode</DropdownMenuItem>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="container py-6">{children}</main>
    </div>
  );
}
