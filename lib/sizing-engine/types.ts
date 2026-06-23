export type ConfidenceRating = "high" | "medium" | "low";
export type DemandSource = "connected" | "manual" | "demo";
export type ProductClass = "solarPanel" | "battery" | "inverter" | "hybridInverter" | "solarHotWater" | "heatPumpHotWater" | "EVCharger" | "smartController" | "backupGateway" | "tariffSoftware";
export type TimeScope = "daily" | "monthly" | "yearly" | "seasonal";
export type ScenarioId = "current" | "solar-only" | "solar-battery" | "tariff-optimisation";

export interface FourLoadModel {
  daytimeFlexibleKwhPerDay: number;
  eveningFixedKwhPerDay: number;
  hotWaterHeatingCoolingKwhPerDay: number;
  futureEvKwhPerDay: number;
  source: DemandSource;
  confidence: ConfidenceRating;
  assumptions: string[];
}

export interface CatalogueProduct {
  productId: string;
  productClass: ProductClass;
  supplier: string;
  model: string;
  displayName: string;
  status: "active" | "draft" | "retired";
  compatibleWith: string[];
  requires: ProductClass[];
  capex: number;
  performanceAssumptions: Record<string, number | string | boolean>;
  sortOrder: number;
}

export interface SelectedInventory {
  productIds: string[];
  solarKw: number;
  batteryKwh: number;
}

export interface ScenarioResult {
  scenarioId: ScenarioId;
  label: string;
  gridImportKwh: number;
  solarGenerationKwh: number;
  batteryDischargeKwh: number;
  exportKwh: number;
  totalCost: number;
  annualSavings: number;
}

export interface RecommendationModel {
  recommendedSolarKw: number;
  recommendedBatteryKwh: number;
  recommendedInverterKw: number;
  selectedScenarioId: ScenarioId;
  estimatedAnnualBillCurrent: number;
  estimatedAnnualBillProposed: number;
  estimatedAnnualSavings: number;
  simplePaybackYears: number | null;
  tenYearNetBenefit: number;
  irrOrRoi: number;
  exportEarnings: number;
  batteryUtilisation: number;
  blackoutBackupValue: number;
  confidenceRating: ConfidenceRating;
  assumptions: string[];
  warnings: string[];
  rankingTags: Array<"Best financial option" | "Best resilience option" | "Best environmental option" | "Not recommended option">;
}
