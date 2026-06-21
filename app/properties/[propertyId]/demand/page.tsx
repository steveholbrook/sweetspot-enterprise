import { Upload } from "lucide-react";
import { DemandSupplyChart } from "@/components/charts/energy-charts";
import { AssumptionDrawer } from "@/components/dashboard/assumption-drawer";
import { ConfidenceBadge } from "@/components/dashboard/confidence-badge";
import { GuidedSetupWizard } from "@/components/dashboard/guided-setup-wizard";
import { MajorLoadSelector } from "@/components/dashboard/major-load-selector";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { buildDemoModel, majorLoads } from "@/lib/demo-data";
import { number } from "@/lib/utils";

export default function DemandPage() {
  const model = buildDemoModel();

  return (
    <>
      <PageHeader
        title="Demand plan"
        description="A traceable 12-month household electricity demand forecast using archetypes, property inputs, occupancy and major-load assumptions."
        actions={
          <>
            <Button variant="outline">
              <Upload className="h-4 w-4" />
              CSV import
            </Button>
            <Button variant="outline">
              <Upload className="h-4 w-4" />
              XLSX import
            </Button>
          </>
        }
      />
      <div className="space-y-6">
        <GuidedSetupWizard current={5} />
        <div className="grid gap-4 md:grid-cols-4">
          <Summary label="Annual demand" value={`${number(model.demand.annualDemand.value)} kWh`} />
          <Summary label="Average daily demand" value={`${number(model.demand.averageDailyDemand.value, 1)} kWh/day`} />
          <Summary label="Peak month" value={model.demand.peakMonth} />
          <Summary label="Lowest month" value={model.demand.lowestMonth} />
        </div>
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Major-load selector</CardTitle>
              <ConfidenceBadge score={model.demand.confidenceScore} />
            </div>
          </CardHeader>
          <CardContent>
            <MajorLoadSelector loads={majorLoads} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Monthly demand and supply overlay</CardTitle>
          </CardHeader>
          <CardContent>
            <DemandSupplyChart data={model.supply} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Demand forecast detail</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>Demand</TableHead>
                  <TableHead>Major loads</TableHead>
                  <TableHead>Daytime</TableHead>
                  <TableHead>Source</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {model.demand.months.map((month) => (
                  <TableRow key={month.month}>
                    <TableCell className="font-medium">{month.month}</TableCell>
                    <TableCell>{number(month.demand.value)} kWh</TableCell>
                    <TableCell>{number(month.majorLoadAdjustment.value)} kWh</TableCell>
                    <TableCell>{number(month.daytimeDemand.value)} kWh</TableCell>
                    <TableCell>
                      <AssumptionDrawer title={`${month.month} demand`} result={month.demand} />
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

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
