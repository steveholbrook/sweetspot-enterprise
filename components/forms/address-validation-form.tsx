"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BatteryCharging, CheckCircle2, Home, Loader2, MapPin, Plus, Sun } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "sweetspot.properties";
const steps = ["Address", "Household", "Major Loads", "Inventory", "Forecast"];

type GeocodeResponse = {
  data: {
    address: string;
    latitude: number;
    longitude: number;
    suburb?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
  source: "live" | "fallback";
  unavailableMessage?: string;
};

type SolarResponse = {
  data: {
    solarSuitabilityScore: number;
    maxSolarCapacityKw: number;
    roofAreaM2: number;
    annualSunshineKwh: number;
    confidenceScore: number;
  };
  source: "live" | "fallback";
  unavailableMessage?: string;
};

type StoredProperty = {
  id: string;
  createdAt: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  latitude: number;
  longitude: number;
  propertyType: string;
  floorAreaM2: number;
  occupants: number;
  adults: number;
  children: number;
  workFromHomeDays: number;
  daytimeOccupancy: string;
  majorLoads: string[];
  inventoryItems: string[];
  solarSuitabilityScore: number;
  maxSolarCapacityKw: number;
  confidenceScore: number;
  dataSource: string;
};

const majorLoadOptions = [
  "Pool pump",
  "Spa / hot tub",
  "Ducted air conditioning",
  "EV charger",
  "Home office equipment",
  "Heat pump hot water"
];

const inventoryOptions = [
  "Existing solar",
  "Battery",
  "Heat pump hot water",
  "Smart battery management",
  "Efficient pool pump",
  "Smart EV charging"
];

function formatEnteredAddress(input: { address: string; suburb: string; state: string; postcode: string }) {
  return [input.address, input.suburb, input.state, input.postcode, "Australia"].filter(Boolean).join(", ");
}

export function AddressValidationForm() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [address, setAddress] = React.useState("18 Sweet Spot Avenue");
  const [suburb, setSuburb] = React.useState("Marrickville");
  const [state, setState] = React.useState("NSW");
  const [postcode, setPostcode] = React.useState("2204");
  const [propertyType, setPropertyType] = React.useState("Free-standing house");
  const [floorArea, setFloorArea] = React.useState("235");
  const [occupants, setOccupants] = React.useState("4");
  const [adults, setAdults] = React.useState("2");
  const [children, setChildren] = React.useState("2");
  const [workFromHomeDays, setWorkFromHomeDays] = React.useState("2");
  const [daytimeOccupancy, setDaytimeOccupancy] = React.useState("Part-time");
  const [selectedLoads, setSelectedLoads] = React.useState<string[]>(["Spa / hot tub", "Ducted air conditioning", "Home office equipment"]);
  const [selectedInventory, setSelectedInventory] = React.useState<string[]>(["Existing solar", "Battery", "Smart battery management"]);
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [geocode, setGeocode] = React.useState<GeocodeResponse | null>(null);
  const [solar, setSolar] = React.useState<SolarResponse | null>(null);

  async function validateAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setGeocode(null);
    setSolar(null);

    try {
      const fullAddress = formatEnteredAddress({ address, suburb, state, postcode });
      const geocodeResponse = await postJson<GeocodeResponse>("/api/geocode", { address: fullAddress });
      const resolvedGeocode =
        geocodeResponse.source === "fallback"
          ? {
              ...geocodeResponse,
              data: {
                ...geocodeResponse.data,
                address: fullAddress,
                suburb,
                state,
                postcode,
                country: "Australia"
              }
            }
          : geocodeResponse;
      setGeocode(resolvedGeocode);

      const solarResponse = await postJson<SolarResponse>("/api/solar", {
        latitude: resolvedGeocode.data.latitude,
        longitude: resolvedGeocode.data.longitude
      });
      setSolar(solarResponse);
      setStep(2);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Address validation failed.");
    } finally {
      setLoading(false);
    }
  }

  function createProperty() {
    if (!geocode || !solar) {
      setError("Validate the address before creating the property.");
      setStep(1);
      return;
    }

    setSaving(true);
    const id = `property-${Date.now()}`;
    const enteredAddress = formatEnteredAddress({ address, suburb, state, postcode });
    const property: StoredProperty = {
      id,
      createdAt: new Date().toISOString(),
      address: enteredAddress,
      suburb,
      state,
      postcode,
      country: "Australia",
      latitude: geocode.data.latitude,
      longitude: geocode.data.longitude,
      propertyType,
      floorAreaM2: Number(floorArea) || 0,
      occupants: Number(occupants) || 0,
      adults: Number(adults) || 0,
      children: Number(children) || 0,
      workFromHomeDays: Number(workFromHomeDays) || 0,
      daytimeOccupancy,
      majorLoads: selectedLoads,
      inventoryItems: selectedInventory,
      solarSuitabilityScore: solar.data.solarSuitabilityScore,
      maxSolarCapacityKw: solar.data.maxSolarCapacityKw,
      confidenceScore: solar.data.confidenceScore,
      dataSource: geocode.source === "live" && solar.source === "live" ? "API-sourced" : "Fallback demo"
    };

    const existing = readStoredProperties();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([property, ...existing]));
    router.push(`/properties/${id}`);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <InlineWizard current={step} />
      {error ? <FormMessage>{error}</FormMessage> : null}

      {step === 1 ? (
        <Form onSubmit={validateAddress}>
          <AddressFields
            address={address}
            suburb={suburb}
            state={state}
            postcode={postcode}
            propertyType={propertyType}
            floorArea={floorArea}
            onAddress={setAddress}
            onSuburb={setSuburb}
            onState={setState}
            onPostcode={setPostcode}
            onPropertyType={setPropertyType}
            onFloorArea={setFloorArea}
          />
          <Button type="submit" className="mt-6" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {loading ? "Validating address" : "Validate address and continue"}
          </Button>
        </Form>
      ) : null}

      {step > 1 ? <ValidationSummary geocode={geocode} solar={solar} onEdit={() => setStep(1)} /> : null}

      {step === 2 ? (
        <StepCard title="Household" description="Confirm the few household values that change the forecast most.">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField>
              <Label htmlFor="occupants">Occupants</Label>
              <Input id="occupants" type="number" value={occupants} onChange={(event) => setOccupants(event.target.value)} />
            </FormField>
            <FormField>
              <Label htmlFor="adults">Adults</Label>
              <Input id="adults" type="number" value={adults} onChange={(event) => setAdults(event.target.value)} />
            </FormField>
            <FormField>
              <Label htmlFor="children">Children</Label>
              <Input id="children" type="number" value={children} onChange={(event) => setChildren(event.target.value)} />
            </FormField>
            <FormField>
              <Label htmlFor="workFromHomeDays">Work-from-home days per week</Label>
              <Input id="workFromHomeDays" type="number" value={workFromHomeDays} onChange={(event) => setWorkFromHomeDays(event.target.value)} />
            </FormField>
            <FormField>
              <Label htmlFor="daytimeOccupancy">Daytime occupancy</Label>
              <Select id="daytimeOccupancy" value={daytimeOccupancy} onChange={(event) => setDaytimeOccupancy(event.target.value)}>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </Select>
            </FormField>
          </div>
          <StepActions onBack={() => setStep(1)} onNext={() => setStep(3)} nextLabel="Continue to major loads" />
        </StepCard>
      ) : null}

      {step === 3 ? (
        <StepCard title="Major loads" description="Select the big loads Sweet Spot should include in the demand forecast.">
          <OptionGrid options={majorLoadOptions} selected={selectedLoads} onChange={setSelectedLoads} />
          <StepActions onBack={() => setStep(2)} onNext={() => setStep(4)} nextLabel="Continue to inventory" />
        </StepCard>
      ) : null}

      {step === 4 ? (
        <StepCard title="Inventory" description="Add current and proposed assets so the forecast can recalculate savings and grid reliance.">
          <OptionGrid options={inventoryOptions} selected={selectedInventory} onChange={setSelectedInventory} />
          <StepActions onBack={() => setStep(3)} onNext={() => setStep(5)} nextLabel="Continue to forecast" />
        </StepCard>
      ) : null}

      {step === 5 ? (
        <StepCard title="Forecast summary" description="Review the setup, then create the property. In demo mode this is saved in your browser.">
          <div className="grid gap-4 md:grid-cols-3">
            <Metric label="Address" value={formatEnteredAddress({ address, suburb, state, postcode })} />
            <Metric label="Household" value={`${occupants} occupants, ${workFromHomeDays} WFH days`} />
            <Metric label="Major loads" value={`${selectedLoads.length} selected`} />
            <Metric label="Inventory" value={`${selectedInventory.length} selected`} />
            <Metric label="Solar suitability" value={`${solar?.data.solarSuitabilityScore ?? 0}/100`} />
            <Metric label="Max solar" value={`${solar?.data.maxSolarCapacityKw ?? 0} kW`} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={() => setStep(4)}>
              Back
            </Button>
            <Button type="button" onClick={createProperty} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {saving ? "Creating property" : "Create property and open plan"}
            </Button>
          </div>
        </StepCard>
      ) : null}
    </div>
  );
}

function AddressFields(props: {
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  propertyType: string;
  floorArea: string;
  onAddress: (value: string) => void;
  onSuburb: (value: string) => void;
  onState: (value: string) => void;
  onPostcode: (value: string) => void;
  onPropertyType: (value: string) => void;
  onFloorArea: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField>
        <Label htmlFor="address">Address</Label>
        <Input id="address" value={props.address} onChange={(event) => props.onAddress(event.target.value)} required />
      </FormField>
      <FormField>
        <Label htmlFor="suburb">Suburb</Label>
        <Input id="suburb" value={props.suburb} onChange={(event) => props.onSuburb(event.target.value)} />
      </FormField>
      <FormField>
        <Label htmlFor="state">State</Label>
        <Select id="state" value={props.state} onChange={(event) => props.onState(event.target.value)}>
          <SelectItem value="NSW">NSW</SelectItem>
          <SelectItem value="VIC">VIC</SelectItem>
          <SelectItem value="QLD">QLD</SelectItem>
          <SelectItem value="SA">SA</SelectItem>
          <SelectItem value="WA">WA</SelectItem>
          <SelectItem value="TAS">TAS</SelectItem>
          <SelectItem value="ACT">ACT</SelectItem>
          <SelectItem value="NT">NT</SelectItem>
        </Select>
      </FormField>
      <FormField>
        <Label htmlFor="postcode">Postcode</Label>
        <Input id="postcode" value={props.postcode} onChange={(event) => props.onPostcode(event.target.value)} />
      </FormField>
      <FormField>
        <Label htmlFor="propertyType">Property type</Label>
        <Select id="propertyType" value={props.propertyType} onChange={(event) => props.onPropertyType(event.target.value)}>
          <SelectItem value="Free-standing house">Free-standing house</SelectItem>
          <SelectItem value="Townhouse">Townhouse</SelectItem>
          <SelectItem value="Apartment">Apartment</SelectItem>
        </Select>
      </FormField>
      <FormField>
        <Label htmlFor="floorArea">Floor area m2</Label>
        <Input id="floorArea" type="number" value={props.floorArea} onChange={(event) => props.onFloorArea(event.target.value)} />
      </FormField>
    </div>
  );
}

function ValidationSummary({
  geocode,
  solar,
  onEdit
}: {
  geocode: GeocodeResponse | null;
  solar: SolarResponse | null;
  onEdit: () => void;
}) {
  if (!geocode || !solar) return null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold">
              <MapPin className="h-5 w-5" />
              Validated address
            </div>
            <Badge variant={geocode.source === "live" ? "battery" : "warning"}>{geocode.source === "live" ? "API-sourced" : "Fallback demo"}</Badge>
          </div>
          <div className="text-sm">
            <p className="font-medium">{geocode.data.address}</p>
            <p className="mt-1 text-muted-foreground">
              Lat {geocode.data.latitude}, lng {geocode.data.longitude}
            </p>
          </div>
          {geocode.unavailableMessage ? (
            <Alert>
              <AlertTitle>Using fallback address data</AlertTitle>
              <AlertDescription>{geocode.unavailableMessage}</AlertDescription>
            </Alert>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={onEdit}>
            Edit address
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold">
              <Sun className="h-5 w-5 text-yellow-700" />
              Solar suitability
            </div>
            <Badge variant={solar.source === "live" ? "battery" : "warning"}>{solar.source === "live" ? "API-sourced" : "Fallback demo"}</Badge>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Suitability score</span>
              <span className="font-medium">{solar.data.solarSuitabilityScore}/100</span>
            </div>
            <Progress value={solar.data.solarSuitabilityScore} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Metric label="Max solar" value={`${solar.data.maxSolarCapacityKw} kW`} />
            <Metric label="Roof area" value={`${solar.data.roofAreaM2} m2`} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InlineWizard({ current }: { current: number }) {
  return (
    <div data-testid="property-setup-wizard" className="grid gap-3 md:grid-cols-5">
      {steps.map((label, index) => {
        const active = index + 1 === current;
        const done = index + 1 < current;
        return (
          <div key={label} className={cn("flex items-center gap-2 rounded-md px-3 py-2", active || done ? "bg-primary/15" : "bg-muted")}>
            {done ? <CheckCircle2 className="h-4 w-4 text-yellow-700" /> : <span className={cn("h-4 w-4 rounded-full border", active && "border-yellow-700")} />}
            <span className="text-sm font-medium">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function StepCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function StepActions({ onBack, onNext, nextLabel }: { onBack: () => void; onNext: () => void; nextLabel: string }) {
  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <Button type="button" variant="outline" onClick={onBack}>
        Back
      </Button>
      <Button type="button" onClick={onNext}>
        {nextLabel}
      </Button>
    </div>
  );
}

function OptionGrid({
  options,
  selected,
  onChange
}: {
  options: string[];
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  function toggle(option: string) {
    onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {options.map((option) => {
        const checked = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={cn("flex items-center gap-3 rounded-md border p-4 text-left transition-colors", checked ? "border-primary bg-primary/10" : "bg-background hover:bg-muted")}
          >
            <span className="grid h-10 w-10 place-items-center rounded-md bg-muted">
              {option.includes("solar") ? <Sun className="h-5 w-5" /> : option.includes("Battery") || option.includes("battery") ? <BatteryCharging className="h-5 w-5" /> : <Home className="h-5 w-5" />}
            </span>
            <span className="font-medium">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function readStoredProperties(): StoredProperty[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as StoredProperty[];
  } catch {
    return [];
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}
