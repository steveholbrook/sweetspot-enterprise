"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { InventoryItem } from "@/lib/types";
import { currency, number } from "@/lib/utils";

export function BeforeAfterToggle({ items }: { items: InventoryItem[] }) {
  const [state, setState] = React.useState<"current" | "proposed">("current");
  const activeItems = state === "current" ? items.filter((item) => item.status === "Existing") : items;
  const annualSaving = activeItems.reduce((sum, item) => sum + item.estimatedAnnualSaving, 0);
  const demandReduction = activeItems.reduce((sum, item) => sum + item.demandReductionKwh, 0);
  const capitalCost = activeItems.reduce((sum, item) => sum + item.capitalCost, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button variant={state === "current" ? "default" : "outline"} onClick={() => setState("current")}>
          Current state
        </Button>
        <Button variant={state === "proposed" ? "default" : "outline"} onClick={() => setState("proposed")}>
          Proposed upgrade
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-md border bg-background p-4">
          <p className="text-sm text-muted-foreground">Active items</p>
          <p className="mt-1 text-xl font-semibold">{activeItems.length}</p>
        </div>
        <div className="rounded-md border bg-background p-4">
          <p className="text-sm text-muted-foreground">Annual saving</p>
          <p className="mt-1 text-xl font-semibold">{currency(annualSaving)}</p>
        </div>
        <div className="rounded-md border bg-background p-4">
          <p className="text-sm text-muted-foreground">Demand reduction</p>
          <p className="mt-1 text-xl font-semibold">{number(demandReduction)} kWh</p>
        </div>
      </div>
      <div className="text-sm text-muted-foreground">
        Proposed capital cost included in recalculation: <strong className="text-foreground">{currency(capitalCost)}</strong>
      </div>
      <div className="flex flex-wrap gap-2">
        {activeItems.map((item) => (
          <Badge key={item.id} variant={item.status === "Existing" ? "battery" : "savings"}>
            {item.itemName}
          </Badge>
        ))}
      </div>
    </div>
  );
}
