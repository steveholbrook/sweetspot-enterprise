"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BatteryCharging, FileText, Sun, Trash2, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DemandSupplyChart } from "@/components/charts/energy-charts";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

const STORAGE_KEY = "sweetspot.properties";

type StoredProperty = {
  id: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  propertyType: string;
  floorAreaM2: number;
  occupants: number;
  majorLoads: string[];
  inventoryItems: string[];
  maxSolarCapacityKw: number;
  confidenceScore: number;
  dataSource: string;
};

export function PropertyOverview({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const model = buildDemoModel();
  const best = model.scenarios[0];
  const [storedProperty, setStoredProperty] = React.useState<StoredProperty | null>(null);

  React.useEffect(() => {
    setStoredProperty(readStoredProperty(propertyId));
  }, [propertyId]);

  const property = storedProperty ?? {
    id: model.property.id,
    address: model.property.address,
    suburb: model.property.suburb,
    state: model.property.state,
    postcode: model.property.postcode,
    country: model.property.country,
    propertyType: model.property.propertyType,
    floorAreaM2: model.property.floorAreaM2,
    occupants: 4,
    majorLoads: ["Spa / hot tub", "Ducted air conditioning", "Home office equipment"],
    inventoryItems: ["Existing solar", "Battery", "Smart battery management"],
    maxSolarCapacityKw: model.property.maxSolarCapacityKw,
    confidenceScore: model.property.confidenceScore,
    dataSource: "Demo"
  };

  function deleteCurrentProperty() {
    if (!storedProperty) return;

    const confirmed = window.confirm(`Delete ${storedProperty.address} from this browser?`);
    if (!confirmed) return;

    const properties = readStoredProperties();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(properties.filter((item) => item.id !== propertyId)));
    router.push("/properties");
    router.refresh();
  }

  return (
    <>
      <PageHeader
        title={property.address}
        description={`${property.suburb}, ${property.state} ${property.postcode}. Property id: ${propertyId}.`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={`/properties/${propertyId}/scenarios`}>Compare scenarios</Link>
            </Button>
            <Button asChild>
              <Link href={`/properties/${propertyId}/proposal`}>
                <FileText className="h-4 w-4" />
                Proposal
              </Link>
            </Button>
            {storedProperty ? (
              <Button variant="destructive" type="button" onClick={deleteCurrentProperty}>
                <Trash2 className="h-4 w-4" />
                Delete property
              </Button>
            ) : null}
          </>
        }
      />
      <div className="space-y-6">
        {storedProperty ? (
          <Card>
            <CardContent className="grid gap-4 p-5 md:grid-cols-4">
              <Summary label="Property type" value={property.propertyType} />
              <Summary label="Floor area" value={`${number(property.floorAreaM2)} m2`} />
              <Summary label="Setup data" value={property.dataSource} />
              <Summary label="Max solar" value={`${property.maxSolarCapacityKw} kW`} />
            </CardContent>
          </Card>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Annual bill" value={currency(model.bill.annualBill.value)} detail="Current modeled bill" tone="grid" icon={<Zap className="h-5 w-5" />} />
          <KpiCard title="Grid reliance" value={percent(model.supply.gridReliancePercent.value)} detail="After solar and battery" tone="grid" icon={<Zap className="h-5 w-5" />} />
          <KpiCard title="Solar generation" value={`${number(model.supply.annualSolarGeneration.value)} kWh`} detail={`${percent(model.supply.solarUtilisationPercent.value)} utilised`} tone="solar" icon={<Sun className="h-5 w-5" />} />
          <KpiCard title="Best scenario" value={best.name} detail={`${currency(best.annualSavings)} savings`} tone="savings" icon={<BatteryCharging className="h-5 w-5" />} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>12-month energy balance</CardTitle>
          </CardHeader>
          <CardContent>
            <DemandSupplyChart data={model.supply} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <p className="font-semibold">{value}</p>
        {label === "Setup data" ? <Badge variant="outline">{value}</Badge> : null}
      </div>
    </div>
  );
}

function readStoredProperty(propertyId: string) {
  return readStoredProperties().find((property) => property.id === propertyId) ?? null;
}

function readStoredProperties() {
  try {
    const properties = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as StoredProperty[];
    return properties;
  } catch {
    return [];
  }
}
