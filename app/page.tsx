import Link from "next/link";
import { ArrowRight, BatteryCharging, BarChart3, FileText, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

export default function HomePage() {
  const model = buildDemoModel();
  const best = model.scenarios[0];

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b bg-background/95">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-primary">SS</span>
            Sweet Spot
          </Link>
          <div className="flex gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard">Open demo</Link>
            </Button>
          </div>
        </div>
      </header>
      <section className="container grid gap-8 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <Badge variant="solar">Residential energy planning</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-normal md:text-5xl">Forecast, compare and explain every household energy number.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Sweet Spot models demand, grid import, solar generation, battery behaviour, tariffs, ROI, payback and CO2 reduction
            with traceable formulas and assumptions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/dashboard">
                Launch demo <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/properties/demo-property/proposal">View proposal</Link>
            </Button>
          </div>
        </div>
        <Card className="shadow-soft">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{model.property.address}</CardTitle>
              <Badge variant="battery">{Math.round(model.property.confidenceScore)}% confidence</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Metric icon={<BarChart3 className="h-4 w-4" />} label="Annual demand" value={`${number(model.demand.annualDemand.value)} kWh`} />
              <Metric icon={<Sun className="h-4 w-4" />} label="Solar generation" value={`${number(model.supply.annualSolarGeneration.value)} kWh`} />
              <Metric icon={<BatteryCharging className="h-4 w-4" />} label="Battery used" value={`${number(model.supply.annualBatteryContribution.value)} kWh`} />
              <Metric icon={<FileText className="h-4 w-4" />} label="Best annual bill" value={currency(best.annualBill)} />
            </div>
            <div className="rounded-lg border bg-muted p-4">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="h-4 w-4 text-green-700" />
                Recommended scenario: {best.name}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {currency(best.annualSavings)} annual savings, {percent(best.selfSufficiencyPercent)} self-sufficiency and{" "}
                {number(best.co2ReductionKg / 1000, 1)} t CO2-e reduction.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-xl font-semibold">{value}</p>
    </div>
  );
}
