import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  title,
  value,
  detail,
  icon,
  tone = "solar"
}: {
  title: string;
  value: string;
  detail: string;
  icon?: ReactNode;
  tone?: "solar" | "battery" | "grid" | "savings";
}) {
  const toneClass = {
    solar: "bg-solar/18 text-yellow-900",
    battery: "bg-battery/15 text-green-800",
    grid: "bg-grid/15 text-blue-800",
    savings: "bg-savings/15 text-purple-800"
  }[tone];

  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-5">
        <div className={cn("grid h-11 w-11 place-items-center rounded-md", toneClass)}>{icon}</div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}
