import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StoredPropertiesList } from "@/components/properties/stored-properties-list";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number } from "@/lib/utils";

export default function PropertiesPage() {
  const model = buildDemoModel();

  return (
    <AppShell>
      <PageHeader
        title="Properties"
        description="Manage residential properties, planning assumptions and proposal history."
        actions={
          <Button asChild>
            <Link href="/properties/new">
              <Plus className="h-4 w-4" />
              New property
            </Link>
          </Button>
        }
      />
      <div className="space-y-6">
        <StoredPropertiesList />
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Demo property</h2>
          <Card>
            <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold">{model.property.address}</h3>
                  <Badge variant="battery">{Math.round(model.property.confidenceScore)}% confidence</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {model.property.suburb}, {model.property.state} {model.property.postcode} - {model.property.propertyType} -{" "}
                  {number(model.property.floorAreaM2)} m2
                </p>
                <p className="mt-3 text-sm">
                  Annual bill {currency(model.bill.annualBill.value)} - Annual demand {number(model.demand.annualDemand.value)} kWh - Max solar{" "}
                  {model.property.maxSolarCapacityKw} kW
                </p>
              </div>
              <Button asChild>
                <Link href={`/properties/${model.property.id}`}>Open property</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
