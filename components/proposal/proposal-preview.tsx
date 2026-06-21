import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

export function ProposalPreview() {
  const model = buildDemoModel();
  const recommended = model.scenarios[0];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Customer proposal preview</CardTitle>
          <Badge variant="savings">Recommended: {recommended.name}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <section className="rounded-lg bg-muted p-5">
          <h2 className="text-xl font-semibold">{model.property.address}</h2>
          <p className="mt-1 text-muted-foreground">
            {model.property.suburb}, {model.property.state} {model.property.postcode}
          </p>
        </section>
        <div className="grid gap-4 md:grid-cols-4">
          <Metric label="Annual demand" value={`${number(model.demand.annualDemand.value)} kWh`} />
          <Metric label="Annual bill" value={currency(recommended.annualBill)} />
          <Metric label="Annual savings" value={currency(recommended.annualSavings)} />
          <Metric label="Payback" value={`${number(recommended.paybackYears, 1)} years`} />
          <Metric label="Self-sufficiency" value={percent(recommended.selfSufficiencyPercent)} />
          <Metric label="Grid import" value={`${number(recommended.gridImportKwh)} kWh`} />
          <Metric label="CO2 reduction" value={`${number(recommended.co2ReductionKg / 1000, 1)} t`} />
          <Metric label="Confidence" value={`${Math.round(recommended.confidenceScore)}%`} />
        </div>
        <section className="space-y-2">
          <h3 className="font-semibold">Recommendation</h3>
          <p className="text-sm text-muted-foreground">
            The recommended scenario reduces grid reliance, improves solar utilisation and creates a credible path towards
            near-zero electricity cost while preserving battery reserve for evening household demand.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
