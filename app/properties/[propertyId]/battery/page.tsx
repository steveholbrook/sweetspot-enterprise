import { BatteryCharging, PlugZap, Sun, Zap } from "lucide-react";
import { BatterySocChart } from "@/components/charts/energy-charts";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildDemoModel } from "@/lib/demo-data";
import { smartBatteryRecommendation } from "@/lib/energy-engine/battery";
import { currency, number } from "@/lib/utils";

export default function BatteryPage() {
  const model = buildDemoModel();
  const recommendation = smartBatteryRecommendation({
    priceNow: 0.32,
    forecastPeakPrice: 0.58,
    forecastLowPrice: 0.06,
    solarSurplusExpected: true,
    feedInTariff: model.tariff.feedInTariff,
    reservePercent: model.battery.reservePercent
  });

  return (
    <>
      <PageHeader title="Smart battery dashboard" description="Simulation and recommendation mode for battery optimisation. No live control is claimed without a connected battery API." />
      <div className="space-y-6">
        <Tabs>
          <TabsList>
            <TabsTrigger active>Demo mode</TabsTrigger>
            <TabsTrigger>Monitoring mode</TabsTrigger>
            <TabsTrigger>Recommendation mode</TabsTrigger>
            <TabsTrigger>Simulation mode</TabsTrigger>
          </TabsList>
          <TabsContent>
            <Alert>
              <AlertTitle>Battery control status</AlertTitle>
              <AlertDescription>
                This dashboard is in demo and simulation mode. Connect a supported battery API before enabling monitoring or control workflows.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="State of charge" value="68%" detail={`${model.battery.reservePercent}% reserve preserved`} tone="battery" icon={<BatteryCharging className="h-5 w-5" />} />
          <KpiCard title="Solar generation now" value="6.4 kW" detail="Surplus available" tone="solar" icon={<Sun className="h-5 w-5" />} />
          <KpiCard title="Household load" value="3.1 kW" detail="Spa and home office active" tone="grid" icon={<PlugZap className="h-5 w-5" />} />
          <KpiCard title="Smart-mode savings" value={currency(720)} detail="Estimated annual impact" tone="savings" icon={<Zap className="h-5 w-5" />} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle>Battery state of charge and price forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <BatterySocChart />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recommendation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Badge variant="battery">{recommendation.mode}</Badge>
              <div className="grid gap-3 text-sm">
                <Metric label="Charge window" value={recommendation.recommendedChargeWindow} />
                <Metric label="Discharge window" value={recommendation.recommendedDischargeWindow} />
                <Metric label="Estimated shift" value={`${number(recommendation.estimatedSavingsKwhEquivalent, 1)} kWh equivalent/day`} />
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {recommendation.rules.map((rule) => (
                  <li key={rule}>- {rule}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
