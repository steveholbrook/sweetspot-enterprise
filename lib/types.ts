export type UserRole = "homeowner" | "consultant" | "admin" | "super_admin";

export type ConfidenceLevel = "High" | "Medium" | "Low";

export type DataSource = "User-entered" | "API-sourced" | "Estimated" | "Demo";

export type Property = {
  id: string;
  organisationId: string;
  ownerId: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  latitude: number;
  longitude: number;
  propertyType: string;
  floorAreaM2: number;
  storeys: number;
  roofType: string;
  houseAge: string;
  solarSuitabilityScore: number;
  maxSolarCapacityKw: number;
  confidenceScore: number;
  dataSource: DataSource;
};

export type MajorLoadName =
  | "Pool pump"
  | "Pool heating"
  | "Spa / hot tub"
  | "Air conditioning"
  | "Ducted air conditioning"
  | "Split-system air conditioning"
  | "Electric heating"
  | "Electric hot water"
  | "Gas hot water"
  | "Heat pump hot water"
  | "Electric cooking"
  | "Gas cooking"
  | "EV charger"
  | "Home office equipment"
  | "Electric dryer"
  | "Dishwasher"
  | "Washing machine"
  | "Irrigation pump"
  | "Sauna"
  | "Workshop equipment";

export type MajorLoadProfile = {
  name: MajorLoadName;
  present: boolean;
  defaultUsageKwhPerMonth: number;
  customUsageKwhPerMonth?: number;
  powerRatingKw: number;
  hoursPerDay: number;
  daysPerMonth: number;
  seasonalFactors: number[];
  peakSplit: number;
  shoulderSplit: number;
  offPeakSplit: number;
  confidenceScore: number;
};

export type TariffPlan = {
  retailer: string;
  tariffType: "flat" | "time_of_use" | "demand" | "wholesale";
  peakRate: number;
  shoulderRate: number;
  offPeakRate: number;
  dailySupplyCharge: number;
  feedInTariff: number;
  demandTariff: number;
  wholesaleExposure: boolean;
};

export type SolarAsset = {
  existing: boolean;
  sizeKw: number;
  panelCount: number;
  panelWattage: number;
  orientation: "North" | "North East" | "East" | "West" | "North West" | "South";
  roofPitch: number;
  inverterSizeKw: number;
  solarAgeYears: number;
  shadingPercent: number;
  performanceRatio: number;
  exportLimitKw: number;
  degradationRate: number;
};

export type BatteryAsset = {
  existing: boolean;
  sizeKwh: number;
  usableCapacityPercent: number;
  roundTripEfficiencyPercent: number;
  maxChargeRateKw: number;
  maxDischargeRateKw: number;
  reservePercent: number;
  brand: string;
  batteryAgeYears: number;
  smartModeEnabled: boolean;
};

export type InventoryItem = {
  id: string;
  itemName: string;
  category: "Generation" | "Storage" | "Demand Reduction" | "Load Shifting";
  status: "Existing" | "Proposed";
  installDate?: string;
  capitalCost: number;
  expectedLifeYears: number;
  demandReductionKwh: number;
  supplyIncreaseKwh: number;
  peakReductionKwh: number;
  offPeakShiftKwh: number;
  estimatedAnnualSaving: number;
  paybackYears: number;
  roiPercent: number;
  co2ReductionKg: number;
  confidenceScore: number;
};

export type ScenarioName =
  | "Current state"
  | "Solar only"
  | "Battery only"
  | "Solar + battery"
  | "Maximum roof solar"
  | "Smart battery mode"
  | "Energy efficiency upgrade"
  | "Full optimisation";

export type AuditEventType =
  | "property_created"
  | "property_updated"
  | "demand_plan_changed"
  | "supply_plan_changed"
  | "inventory_item_added"
  | "inventory_item_edited"
  | "inventory_item_deleted"
  | "scenario_generated"
  | "pdf_proposal_generated"
  | "assumption_changed"
  | "admin_action_performed"
  | "user_login"
  | "api_connection_added"
  | "api_connection_removed";
