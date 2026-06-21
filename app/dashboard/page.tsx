import { BatteryCharging, DollarSign, Gauge, Leaf, PlugZap, Sun } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { GuidedSetupWizard } from "@/components/dashboard/guided-setup-wizard";
import { MonthlyStoryCard } from "@/components/dashboard/monthly-story-card";
import { DemandSupplyChart, GridRelianceAreaChart, ScenarioComparisonChart } from "@/components/charts/energy-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

export default function DashboardPage() {
  const model = buildDemoModel();
  const best = model.scenarios[0];

  return (
    <AppShell>
      <PageHeader
        title="Energy planning dashboard"
        description="A 12-month demand and supply model for the demo property, with traceable assumptions and scenario ranking."
      />
      <div className="space-y-6">
        <GuidedSetupWizard />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Annual demand" value={`${number(model.demand.annualDemand.value)} kWh`} detail={`Peak month: ${model.demand.peakMonth}`} icon={<Gauge className="h-5 w-5" />} />
          <KpiCard title="Annual bill" value={currency(model.bill.annualBill.value)} detail="Time-of-use tariff applied" tone="grid" icon={<DollarSign className="h-5 w-5" />} />
          <KpiCard title="Grid reliance" value={percent(model.supply.gridReliancePercent.value)} detail={`${number(model.supply.annualGridImport.value)} kWh imported`} tone="grid" icon={<PlugZap className="h-5 w-5" />} />
          <KpiCard title="Solar used" value={percent(model.supply.solarUtilisationPercent.value)} detail={`${number(model.supply.annualSolarGeneration.value)} kWh generated`} tone="solar" icon={<Sun className="h-5 w-5" />} />
          <KpiCard title="Battery used" value={`${number(model.supply.annualBatteryContribution.value)} kWh`} detail="Solar surplus shifted to evening" tone="battery" icon={<BatteryCharging className="h-5 w-5" />} />
          <KpiCard title="Annual savings" value={currency(best.annualSavings)} detail={`Recommended: ${best.name}`} tone="savings" icon={<DollarSign className="h-5 w-5" />} />
          <KpiCard title="Payback" value={`${number(best.paybackYears, 1)} years`} detail={`${percent(best.roiPercent)} ROI over asset life`} tone="savings" icon={<Gauge className="h-5 w-5" />} />
          <KpiCard title="CO2 reduction" value={`${number(best.co2ReductionKg / 1000, 1)} t`} detail="Compared with grid-only baseline" tone="battery" icon={<Leaf className="h-5 w-5" />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle>Demand, solar, battery and grid by month</CardTitle>
            </CardHeader>
            <CardContent>
              <DemandSupplyChart data={model.supply} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Scenario comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ScenarioComparisonChart scenarios={model.scenarios.slice(0, 5)} />
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <MonthlyStoryCard month={model.supply.months[0]} />
          <Card>
            <CardHeader>
              <CardTitle>Grid reliance trajectory</CardTitle>
            </CardHeader>
            <CardContent>
              <GridRelianceAreaChart data={model.supply} />
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
