import { AssumptionDrawer } from "@/components/dashboard/assumption-drawer";
import { ConfidenceBadge } from "@/components/dashboard/confidence-badge";
import { DemandSupplyChart, GridRelianceAreaChart } from "@/components/charts/energy-charts";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { buildDemoModel } from "@/lib/demo-data";
import { number, percent } from "@/lib/utils";

export default function SupplyPage() {
  const model = buildDemoModel();

  return (
    <>
      <PageHeader title="Supply plan" description="Grid, solar and battery supply are calculated month-by-month from the demand plan." />
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Summary label="Solar generation" value={`${number(model.supply.annualSolarGeneration.value)} kWh`} tone="solar" />
          <Summary label="Battery contribution" value={`${number(model.supply.annualBatteryContribution.value)} kWh`} tone="battery" />
          <Summary label="Grid import" value={`${number(model.supply.annualGridImport.value)} kWh`} tone="grid" />
          <Summary label="Self-sufficiency" value={percent(model.supply.selfSufficiencyPercent.value)} tone="savings" />
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Supply mix</CardTitle>
                <ConfidenceBadge score={model.supply.annualGridImport.confidenceScore} />
              </div>
            </CardHeader>
            <CardContent>
              <DemandSupplyChart data={model.supply} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Grid reliance and self-sufficiency</CardTitle>
            </CardHeader>
            <CardContent>
              <GridRelianceAreaChart data={model.supply} />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Monthly supply outputs</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>Solar</TableHead>
                  <TableHead>Battery</TableHead>
                  <TableHead>Grid import</TableHead>
                  <TableHead>Grid export</TableHead>
                  <TableHead>Source</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {model.supply.months.map((month) => (
                  <TableRow key={month.month}>
                    <TableCell className="font-medium">{month.month}</TableCell>
                    <TableCell>{number(month.solarGeneration.value)} kWh</TableCell>
                    <TableCell>{number(month.batteryDischargeToHousehold.value)} kWh</TableCell>
                    <TableCell>{number(month.gridImport.value)} kWh</TableCell>
                    <TableCell>{number(month.gridExport.value)} kWh</TableCell>
                    <TableCell>
                      <AssumptionDrawer title={`${month.month} grid import`} result={month.gridImport} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Summary({ label, value, tone }: { label: string; value: string; tone: "solar" | "battery" | "grid" | "savings" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <Badge variant={tone}>{label}</Badge>
        <p className="mt-3 text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
