import { ScenarioComparisonChart, WaterfallApproxChart } from "@/components/charts/energy-charts";
import { ScenarioTile } from "@/components/dashboard/scenario-tile";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDemoModel } from "@/lib/demo-data";

export default function ScenariosPage() {
  const model = buildDemoModel();

  return (
    <>
      <PageHeader title="Scenario comparison" description="Rank scenarios by annual cost, savings, payback, ROI, self-sufficiency and carbon reduction." />
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Annual bill and savings</CardTitle>
            </CardHeader>
            <CardContent>
              <ScenarioComparisonChart scenarios={model.scenarios} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Waterfall-style bill reduction</CardTitle>
            </CardHeader>
            <CardContent>
              <WaterfallApproxChart scenarios={model.scenarios} />
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {model.scenarios.map((scenario, index) => (
            <ScenarioTile key={scenario.name} scenario={scenario} rank={index + 1} />
          ))}
        </div>
      </div>
    </>
  );
}
