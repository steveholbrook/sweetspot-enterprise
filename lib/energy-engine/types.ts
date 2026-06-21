import type { BatteryAsset, InventoryItem, MajorLoadProfile, ScenarioName, SolarAsset, TariffPlan } from "@/lib/types";

export type ExplainedNumber<T extends number = number> = {
  value: T;
  unit: string;
  formula: string;
  inputs: Record<string, number | string | boolean | null>;
  source: string;
  confidenceScore: number;
  warnings: string[];
};

export type MonthlyDemandResult = {
  month: string;
  monthIndex: number;
  baseline: ExplainedNumber;
  propertyAdjustment: ExplainedNumber;
  occupancyAdjustment: ExplainedNumber;
  majorLoadAdjustment: ExplainedNumber;
  seasonalAdjustment: ExplainedNumber;
  manualOverride: ExplainedNumber;
  demand: ExplainedNumber;
  daytimeDemand: ExplainedNumber;
  nightDemand: ExplainedNumber;
};

export type DemandForecast = {
  months: MonthlyDemandResult[];
  annualDemand: ExplainedNumber;
  averageDailyDemand: ExplainedNumber;
  peakMonth: string;
  lowestMonth: string;
  confidenceScore: number;
};

export type DemandInput = {
  baselineMonthlyKwh: number[];
  floorAreaM2: number;
  referenceFloorAreaM2: number;
  occupants: number;
  referenceOccupants: number;
  workFromHomeDays: number;
  majorLoads: MajorLoadProfile[];
  seasonalFactors: number[];
  manualOverrides?: Partial<Record<number, number>>;
};

export type SolarInput = {
  solar: SolarAsset;
  peakSunHours: number[];
  orientationFactor: number;
};

export type BatteryInput = {
  battery: BatteryAsset;
  cyclesPerMonth: number;
};

export type MonthlySupplyResult = {
  month: string;
  demandKwh: number;
  solarGeneration: ExplainedNumber;
  directSolarSelfConsumption: ExplainedNumber;
  solarSurplus: ExplainedNumber;
  batteryChargeFromSolar: ExplainedNumber;
  batteryDischargeToHousehold: ExplainedNumber;
  gridImport: ExplainedNumber;
  gridExport: ExplainedNumber;
  solarUtilisationPercent: ExplainedNumber;
  gridReliancePercent: ExplainedNumber;
  selfSufficiencyPercent: ExplainedNumber;
};

export type SupplyForecast = {
  months: MonthlySupplyResult[];
  annualSolarGeneration: ExplainedNumber;
  annualBatteryContribution: ExplainedNumber;
  annualGridImport: ExplainedNumber;
  annualGridExport: ExplainedNumber;
  solarUtilisationPercent: ExplainedNumber;
  gridReliancePercent: ExplainedNumber;
  selfSufficiencyPercent: ExplainedNumber;
};

export type MonthlyBillResult = {
  month: string;
  gridImportCost: ExplainedNumber;
  dailySupplyCharge: ExplainedNumber;
  feedInCredit: ExplainedNumber;
  demandCharges: ExplainedNumber;
  monthlyBill: ExplainedNumber;
};

export type AnnualBillResult = {
  months: MonthlyBillResult[];
  annualBill: ExplainedNumber;
};

export type FinancialResult = {
  annualSaving: ExplainedNumber;
  paybackYears: ExplainedNumber;
  roiPercent: ExplainedNumber;
  lifetimeSavings: ExplainedNumber;
};

export type CarbonResult = {
  baselineGridEmissions: ExplainedNumber;
  scenarioGridEmissions: ExplainedNumber;
  co2Reduction: ExplainedNumber;
};

export type ScenarioResult = {
  name: ScenarioName;
  capitalCost: number;
  annualBill: number;
  annualSavings: number;
  paybackYears: number;
  roiPercent: number;
  gridImportKwh: number;
  gridExportKwh: number;
  selfSufficiencyPercent: number;
  solarUtilisationPercent: number;
  co2ReductionKg: number;
  confidenceScore: number;
  rankScore: number;
};

export type ScenarioInput = {
  demand: DemandForecast;
  solar: SolarAsset;
  battery: BatteryAsset;
  tariff: TariffPlan;
  inventory: InventoryItem[];
  baselineAnnualBill: number;
};
