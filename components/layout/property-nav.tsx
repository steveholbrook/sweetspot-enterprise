import Link from "next/link";
import { Button } from "@/components/ui/button";

const tabs = [
  ["Overview", ""],
  ["Address", "address"],
  ["Demand", "demand"],
  ["Supply", "supply"],
  ["Inventory", "inventory"],
  ["Battery", "battery"],
  ["Scenarios", "scenarios"],
  ["Proposal", "proposal"]
] as const;

export function PropertyNav({ propertyId }: { propertyId: string }) {
  return (
    <div className="mb-6 flex gap-2 overflow-x-auto rounded-lg border bg-card p-2">
      {tabs.map(([label, path]) => (
        <Button key={label} variant="ghost" size="sm" asChild>
          <Link href={`/properties/${propertyId}${path ? `/${path}` : ""}`}>{label}</Link>
        </Button>
      ))}
    </div>
  );
}
