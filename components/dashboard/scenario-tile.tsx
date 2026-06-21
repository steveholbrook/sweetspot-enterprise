import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ScenarioResult } from "@/lib/energy-engine/types";
import { currency, number, percent } from "@/lib/utils";
import { ConfidenceBadge } from "./confidence-badge";

export function ScenarioTile({ scenario, rank }: { scenario: ScenarioResult; rank: number }) {
  return (
    <Card className={rank === 1 ? "border-primary shadow-soft" : undefined}>
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Badge variant={rank === 1 ? "solar" : "outline"}>Rank {rank}</Badge>
            <CardTitle className="mt-3">{scenario.name}</CardTitle>
          </div>
          <ArrowUpRight className="h-5 w-5 text-muted-foreground" />
        </div>
        <ConfidenceBadge score={scenario.confidenceScore} />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Metric label="Capital cost" value={currency(scenario.capitalCost)} />
          <Metric label="Annual bill" value={currency(scenario.annualBill)} />
          <Metric label="Savings" value={currency(scenario.annualSavings)} />
          <Metric label="Payback" value={`${number(scenario.paybackYears, 1)} yrs`} />
          <Metric label="ROI" value={percent(scenario.roiPercent, 0)} />
          <Metric label="CO2 cut" value={`${number(scenario.co2ReductionKg / 1000, 1)} t`} />
        </div>
        <div>
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>Self-sufficiency</span>
            <span>{percent(scenario.selfSufficiencyPercent, 0)}</span>
          </div>
          <Progress value={scenario.selfSufficiencyPercent} />
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
