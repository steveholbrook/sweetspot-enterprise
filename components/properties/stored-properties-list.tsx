"use client";

import * as React from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { number } from "@/lib/utils";

const STORAGE_KEY = "sweetspot.properties";

type StoredProperty = {
  id: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  propertyType: string;
  floorAreaM2: number;
  occupants: number;
  majorLoads: string[];
  inventoryItems: string[];
  maxSolarCapacityKw: number;
  confidenceScore: number;
  dataSource: string;
};

export function StoredPropertiesList() {
  const [properties, setProperties] = React.useState<StoredProperty[]>([]);

  React.useEffect(() => {
    try {
      setProperties(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as StoredProperty[]);
    } catch {
      setProperties([]);
    }
  }, []);

  function deleteProperty(propertyId: string) {
    const property = properties.find((item) => item.id === propertyId);
    const confirmed = window.confirm(`Delete ${property?.address ?? "this property"} from this browser?`);
    if (!confirmed) return;

    const nextProperties = properties.filter((item) => item.id !== propertyId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProperties));
    setProperties(nextProperties);
  }

  if (properties.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Saved in this browser</h2>
      {properties.map((property) => (
        <Card key={property.id}>
          <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-semibold">{property.address}</h3>
                <Badge variant="battery">{Math.round(property.confidenceScore)}% confidence</Badge>
                <Badge variant="outline">{property.dataSource}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {property.suburb}, {property.state} {property.postcode} - {property.propertyType} - {number(property.floorAreaM2)} m2
              </p>
              <p className="mt-3 text-sm">
                {property.occupants} occupants - {property.majorLoads.length} major loads - {property.inventoryItems.length} inventory items - max solar{" "}
                {property.maxSolarCapacityKw} kW
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:justify-end">
              <Button variant="outline" type="button" onClick={() => deleteProperty(property.id)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              <Button asChild>
                <Link href={`/properties/${property.id}`}>Open property</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
