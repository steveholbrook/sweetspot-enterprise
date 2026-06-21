"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMyProperties, PropertyRecord } from "@/lib/firebase/property-store";

export function StoredPropertiesList() {
  const [properties, setProperties] = React.useState<PropertyRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  async function loadProperties() {
    setLoading(true);
    setError("");

    try {
      const rows = await getMyProperties();
      setProperties(rows);
    } catch (loadError) {
      console.error(loadError);
      setError(loadError instanceof Error ? loadError.message : "Failed to load Firebase properties.");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    loadProperties();
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Saved Firebase properties</h2>

        <Button variant="outline" type="button" onClick={loadProperties}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {loading && (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">
            Loading Firebase properties...
          </CardContent>
        </Card>
      )}

      {error && (
        <Card>
          <CardContent className="p-5 text-sm text-red-600">
            {error}
          </CardContent>
        </Card>
      )}

      {!loading && !error && properties.length === 0 && (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">
            No Firebase properties found for this browser user yet. Create one from the Firebase test page or wire the New Property screen to Firebase next.
          </CardContent>
        </Card>
      )}

      {properties.map((property) => (
        <Card key={property.id}>
          <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-semibold">{property.address}</h3>
                <Badge variant="outline">Firebase</Badge>
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                {[property.suburb, property.state, property.postcode]
                  .filter(Boolean)
                  .join(", ") || "Location details not set"}
              </p>

              <p className="mt-3 text-sm">
                Daily demand {property.dailyKwh ?? "Not set"} kWh
                {property.solarKw ? ` - Solar ${property.solarKw} kW` : ""}
                {property.batteryKwh ? ` - Battery ${property.batteryKwh} kWh` : ""}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Firebase ID: {property.id}
              </p>
            </div>

            <Button asChild>
              <Link href={`/properties/${property.id}`}>Open property</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}