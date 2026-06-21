"use client";

import { BatteryCharging, BriefcaseBusiness, Car, ChefHat, Fan, Flame, Heater, Waves } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MajorLoadProfile } from "@/lib/types";
import { cn, number } from "@/lib/utils";

const icons = {
  "Pool pump": Waves,
  "Spa / hot tub": Waves,
  "Ducted air conditioning": Fan,
  "EV charger": Car,
  "Home office equipment": BriefcaseBusiness,
  "Heat pump hot water": Heater,
  "Electric cooking": ChefHat,
  "Electric heating": Flame,
  Battery: BatteryCharging
};

export function MajorLoadSelector({ loads }: { loads: MajorLoadProfile[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {loads.map((load) => {
        const Icon = icons[load.name as keyof typeof icons] ?? BatteryCharging;
        return (
          <Card key={load.name} className={cn(load.present && "border-primary bg-primary/5")}>
            <CardContent className="flex items-start gap-3 p-4">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-muted">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{load.name}</p>
                  <Badge variant={load.present ? "battery" : "outline"}>{load.present ? "Present" : "Not present"}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {number(load.customUsageKwhPerMonth ?? load.defaultUsageKwhPerMonth)} kWh/month default
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {load.powerRatingKw} kW, {load.hoursPerDay} h/day, {load.daysPerMonth} days/month
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
