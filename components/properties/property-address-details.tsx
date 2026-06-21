"use client";

import * as React from "react";
import { MapPin, Sun } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { buildDemoModel } from "@/lib/demo-data";
import { number } from "@/lib/utils";

const STORAGE_KEY = "sweetspot.properties";

type StoredProperty = {
  id: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  latitude: number;
  longitude: number;
  propertyType: string;
  floorAreaM2: number;
  solarSuitabilityScore: number;
  maxSolarCapacityKw: number;
  confidenceScore: number;
  dataSource: string;
};

export function PropertyAddressDetails({ propertyId }: { propertyId: string }) {
  const { property: demoProperty } = buildDemoModel();
  const [storedProperty, setStoredProperty] = React.useState<StoredProperty | null>(null);

  React.useEffect(() => {
    try {
      const properties = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as StoredProperty[];
      setStoredProperty(properties.find((property) => property.id === propertyId) ?? null);
    } catch {
      setStoredProperty(null);
    }
  }, [propertyId]);

  const property = storedProperty ?? {
    id: demoProperty.id,
    address: demoProperty.address,
    suburb: demoProperty.suburb,
    state: demoProperty.state,
    postcode: demoProperty.postcode,
    country: demoProperty.country,
    latitude: demoProperty.latitude,
    longitude: demoProperty.longitude,
    propertyType: demoProperty.propertyType,
    floorAreaM2: demoProperty.floorAreaM2,
    solarSuitabilityScore: demoProperty.solarSuitabilityScore,
    maxSolarCapacityKw: demoProperty.maxSolarCapacityKw,
    confidenceScore: demoProperty.confidenceScore,
    dataSource: "Demo"
  };

  return (
    <>
      <PageHeader title="Address setup" description="Validated address, property context and Google Solar suitability inputs." />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Validated address
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xl font-semibold">{property.address}</p>
              <p className="text-muted-foreground">
                {property.suburb}, {property.state} {property.postcode}, {property.country}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Metric label="Latitude" value={String(property.latitude)} source={property.dataSource} />
              <Metric label="Longitude" value={String(property.longitude)} source={property.dataSource} />
              <Metric label="Property type" value={property.propertyType} source="User-entered" />
              <Metric label="Floor area" value={`${number(property.floorAreaM2)} m2`} source="User-entered" />
              <Metric label="Property ID" value={propertyId} source="Demo store" />
              <Metric label="Data source" value={property.dataSource} source="Validation" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="h-5 w-5 text-yellow-700" />
              Solar suitability
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Suitability score</span>
                <span className="font-medium">{property.solarSuitabilityScore}/100</span>
              </div>
              <Progress value={property.solarSuitabilityScore} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric label="Max solar capacity" value={`${property.maxSolarCapacityKw} kW`} source={property.dataSource} />
              <Metric label="Confidence" value={`${property.confidenceScore}%`} source="Mixed" />
              <Metric label="Storage mode" value={storedProperty ? "Browser demo" : "Built-in demo"} source="Current app mode" />
            </div>
            <div className="rounded-md border bg-muted p-4 text-sm text-muted-foreground">
              In demo mode, created properties are saved in this browser. With Supabase enabled, this flow should persist to Postgres.
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Metric({ label, value, source }: { label: string; value: string; source: string }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-1 break-words font-semibold">{value}</p>
      <Badge className="mt-2" variant="outline">
        {source}
      </Badge>
    </div>
  );
}
