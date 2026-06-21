import type { BatteryAsset, InventoryItem, MajorLoadProfile, Property, SolarAsset, TariffPlan } from "@/lib/types";
import type { DemandInput } from "@/lib/energy-engine/types";
import { forecastDemand } from "@/lib/energy-engine/demand";
import { forecastSupply } from "@/lib/energy-engine/supply";
import { orientationFactor } from "@/lib/energy-engine/solar";
import { calculateAnnualBill } from "@/lib/energy-engine/tariffs";
import { compareScenarios } from "@/lib/energy-engine/scenarios";

export const demoProperty: Property = {
  id: "demo-property",
  organisationId: "demo-org",
  ownerId: "demo-user",
  address: "18 Sweet Spot Avenue",
  suburb: "Marrickville",
  state: "NSW",
  postcode: "2204",
  country: "Australia",
  latitude: -33.9103,
  longitude: 151.1555,
  propertyType: "Free-standing house",
  floorAreaM2: 235,
  storeys: 2,
  roofType: "Tiled hip roof",
  houseAge: "1990 to 2010",
  solarSuitabilityScore: 86,
  maxSolarCapacityKw: 22.4,
  confidenceScore: 82,
  dataSource: "Demo"
};

export const archetypes = [
  "4-person Sydney family with solar, battery and spa",
  "4-person family with pool and air conditioning",
  "Retired couple",
  "Young professional couple",
  "EV household",
  "High-consumption family",
  "Gas-heavy household",
  "All-electric household",
  "Home office household",
  "Large house with pool, spa and ducted air conditioning"
];

export const majorLoads: MajorLoadProfile[] = [
  {
    name: "Pool pump",
    present: false,
    defaultUsageKwhPerMonth: 180,
    powerRatingKw: 1.2,
    hoursPerDay: 5,
    daysPerMonth: 30,
    seasonalFactors: [1.25, 1.2, 1.1, 0.8, 0.65, 0.6, 0.6, 0.72, 0.9, 1.05, 1.15, 1.25],
    peakSplit: 0.18,
    shoulderSplit: 0.52,
    offPeakSplit: 0.3,
    confidenceScore: 74
  },
  {
    name: "Spa / hot tub",
    present: true,
    defaultUsageKwhPerMonth: 360,
    powerRatingKw: 3.4,
    hoursPerDay: 3.5,
    daysPerMonth: 30,
    seasonalFactors: [0.95, 0.95, 1.0, 1.12, 1.25, 1.35, 1.4, 1.3, 1.18, 1.05, 0.98, 0.95],
    peakSplit: 0.45,
    shoulderSplit: 0.25,
    offPeakSplit: 0.3,
    confidenceScore: 71
  },
  {
    name: "Ducted air conditioning",
    present: true,
    defaultUsageKwhPerMonth: 310,
    powerRatingKw: 7.2,
    hoursPerDay: 2.1,
    daysPerMonth: 22,
    seasonalFactors: [1.55, 1.45, 1.1, 0.55, 0.35, 0.45, 0.55, 0.62, 0.7, 0.9, 1.15, 1.48],
    peakSplit: 0.58,
    shoulderSplit: 0.28,
    offPeakSplit: 0.14,
    confidenceScore: 68
  },
  {
    name: "EV charger",
    present: false,
    defaultUsageKwhPerMonth: 280,
    powerRatingKw: 7,
    hoursPerDay: 1.3,
    daysPerMonth: 28,
    seasonalFactors: Array(12).fill(1),
    peakSplit: 0.1,
    shoulderSplit: 0.15,
    offPeakSplit: 0.75,
    confidenceScore: 65
  },
  {
    name: "Home office equipment",
    present: true,
    defaultUsageKwhPerMonth: 75,
    powerRatingKw: 0.45,
    hoursPerDay: 6,
    daysPerMonth: 18,
    seasonalFactors: Array(12).fill(1),
    peakSplit: 0.25,
    shoulderSplit: 0.65,
    offPeakSplit: 0.1,
    confidenceScore: 82
  },
  {
    name: "Heat pump hot water",
    present: false,
    defaultUsageKwhPerMonth: 105,
    powerRatingKw: 1.1,
    hoursPerDay: 3.1,
    daysPerMonth: 30,
    seasonalFactors: [0.85, 0.85, 0.95, 1, 1.08, 1.18, 1.22, 1.16, 1.04, 0.95, 0.9, 0.85],
    peakSplit: 0.05,
    shoulderSplit: 0.45,
    offPeakSplit: 0.5,
    confidenceScore: 77
  }
];

export const solarAsset: SolarAsset = {
  existing: true,
  sizeKw: 15,
  panelCount: 36,
  panelWattage: 415,
  orientation: "North",
  roofPitch: 22,
  inverterSizeKw: 10,
  solarAgeYears: 2,
  shadingPercent: 8,
  performanceRatio: 0.82,
  exportLimitKw: 10,
  degradationRate: 0.006
};

export const batteryAsset: BatteryAsset = {
  existing: true,
  sizeKwh: 12.5,
  usableCapacityPercent: 92,
  roundTripEfficiencyPercent: 90,
  maxChargeRateKw: 5,
  maxDischargeRateKw: 5,
  reservePercent: 12,
  brand: "Demo Battery",
  batteryAgeYears: 1,
  smartModeEnabled: true
};

export const tariffPlan: TariffPlan = {
  retailer: "Sweet Energy Demo",
  tariffType: "time_of_use",
  peakRate: 0.48,
  shoulderRate: 0.29,
  offPeakRate: 0.18,
  dailySupplyCharge: 1.19,
  feedInTariff: 0.07,
  demandTariff: 0,
  wholesaleExposure: false
};

export const inventoryItems: InventoryItem[] = [
  {
    id: "inv-solar",
    itemName: "Existing 15 kW solar system",
    category: "Generation",
    status: "Existing",
    installDate: "2024-09-01",
    capitalCost: 0,
    expectedLifeYears: 20,
    demandReductionKwh: 0,
    supplyIncreaseKwh: 19500,
    peakReductionKwh: 0,
    offPeakShiftKwh: 0,
    estimatedAnnualSaving: 3820,
    paybackYears: 0,
    roiPercent: 0,
    co2ReductionKg: 6210,
    confidenceScore: 84
  },
  {
    id: "inv-battery",
    itemName: "Existing 12.5 kWh battery",
    category: "Storage",
    status: "Existing",
    installDate: "2025-02-15",
    capitalCost: 0,
    expectedLifeYears: 12,
    demandReductionKwh: 0,
    supplyIncreaseKwh: 0,
    peakReductionKwh: 2550,
    offPeakShiftKwh: 1120,
    estimatedAnnualSaving: 980,
    paybackYears: 0,
    roiPercent: 0,
    co2ReductionKg: 1220,
    confidenceScore: 78
  },
  {
    id: "inv-heat-pump",
    itemName: "Heat pump hot water upgrade",
    category: "Demand Reduction",
    status: "Proposed",
    capitalCost: 4200,
    expectedLifeYears: 12,
    demandReductionKwh: 1380,
    supplyIncreaseKwh: 0,
    peakReductionKwh: 380,
    offPeakShiftKwh: 260,
    estimatedAnnualSaving: 510,
    paybackYears: 8.2,
    roiPercent: 45,
    co2ReductionKg: 910,
    confidenceScore: 73
  },
  {
    id: "inv-smart",
    itemName: "Smart battery management",
    category: "Load Shifting",
    status: "Proposed",
    capitalCost: 1800,
    expectedLifeYears: 5,
    demandReductionKwh: 0,
    supplyIncreaseKwh: 0,
    peakReductionKwh: 1780,
    offPeakShiftKwh: 1680,
    estimatedAnnualSaving: 720,
    paybackYears: 2.5,
    roiPercent: 100,
    co2ReductionKg: 320,
    confidenceScore: 69
  }
];

export const demandInput: DemandInput = {
  baselineMonthlyKwh: [770, 720, 690, 620, 610, 650, 690, 670, 620, 640, 700, 760],
  floorAreaM2: demoProperty.floorAreaM2,
  referenceFloorAreaM2: 210,
  occupants: 4,
  referenceOccupants: 4,
  workFromHomeDays: 2,
  majorLoads,
  seasonalFactors: [1.08, 1.05, 0.98, 0.92, 0.95, 1.04, 1.08, 1.03, 0.96, 0.94, 1.0, 1.07]
};

export function buildDemoModel() {
  const demand = forecastDemand(demandInput);
  const supply = forecastSupply({
    demand,
    solar: {
      solar: solarAsset,
      peakSunHours: [6.2, 5.8, 5.1, 4.1, 3.4, 3.1, 3.3, 4.1, 4.8, 5.4, 5.8, 6.3],
      orientationFactor: orientationFactor(solarAsset.orientation)
    },
    battery: {
      battery: batteryAsset,
      cyclesPerMonth: batteryAsset.smartModeEnabled ? 24 : 18
    }
  });
  const bill = calculateAnnualBill({ supply, tariff: tariffPlan });
  const scenarios = compareScenarios({
    demand,
    solar: solarAsset,
    battery: batteryAsset,
    tariff: tariffPlan,
    inventory: inventoryItems,
    baselineAnnualBill: 6800
  });

  return {
    property: demoProperty,
    demand,
    supply,
    bill,
    scenarios,
    inventory: inventoryItems,
    tariff: tariffPlan,
    solar: solarAsset,
    battery: batteryAsset
  };
}

export const demoAuditLogs = [
  {
    id: "audit-1",
    eventType: "property_created",
    entityType: "property",
    entityId: demoProperty.id,
    user: "demo@sweetspot.com.au",
    timestamp: "2026-06-20T08:05:00+10:00"
  },
  {
    id: "audit-2",
    eventType: "demand_plan_changed",
    entityType: "demand_plan",
    entityId: "demand-demo",
    user: "consultant@sweetspot.com.au",
    timestamp: "2026-06-20T08:16:00+10:00"
  },
  {
    id: "audit-3",
    eventType: "scenario_generated",
    entityType: "scenario",
    entityId: "scenario-full",
    user: "consultant@sweetspot.com.au",
    timestamp: "2026-06-20T08:28:00+10:00"
  },
  {
    id: "audit-4",
    eventType: "pdf_proposal_generated",
    entityType: "proposal",
    entityId: "proposal-demo",
    user: "consultant@sweetspot.com.au",
    timestamp: "2026-06-20T08:33:00+10:00"
  }
];
