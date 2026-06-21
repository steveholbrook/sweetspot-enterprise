import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonthlySupplyResult } from "@/lib/energy-engine/types";
import { number } from "@/lib/utils";

export function MonthlyStoryCard({ month }: { month: MonthlySupplyResult }) {
  const solarCover = month.demandKwh === 0 ? 0 : ((month.directSolarSelfConsumption.value + month.batteryDischargeToHousehold.value) / month.demandKwh) * 100;
  const story =
    solarCover > 75
      ? "Solar and battery cover most household use this month."
      : solarCover > 45
        ? "The home is partly self-sufficient, with evening imports still material."
        : "Grid import remains the main source of supply this month.";

  return (
    <Card>
      <CardHeader>
        <CardTitle>{month.month} energy story</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground">{story}</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-muted-foreground">Demand</p>
            <p className="font-semibold">{number(month.demandKwh)} kWh</p>
          </div>
          <div>
            <p className="text-muted-foreground">Grid import</p>
            <p className="font-semibold">{number(month.gridImport.value)} kWh</p>
          </div>
          <div>
            <p className="text-muted-foreground">Solar used</p>
            <p className="font-semibold">{number(month.directSolarSelfConsumption.value)} kWh</p>
          </div>
          <div>
            <p className="text-muted-foreground">Battery used</p>
            <p className="font-semibold">{number(month.batteryDischargeToHousehold.value)} kWh</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
