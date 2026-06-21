import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { PropertyNav } from "@/components/layout/property-nav";

export default async function PropertyLayout({ children, params }: { children: ReactNode; params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;

  return (
    <AppShell>
      <PropertyNav propertyId={propertyId} />
      {children}
    </AppShell>
  );
}
