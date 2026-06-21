import type { BatteryAsset, InventoryItem, SolarAsset } from "@/lib/types";
import type { ScenarioInput, ScenarioResult } from "./types";
import { forecastSupply } from "./supply";
import { orientationFactor } from "./solar";
import { calculateAnnualBill } from "./tariffs";
import { calculateFinancials } from "./financials";
import { calculateCarbonReduction } from "./carbon";
import { calculateScenarioConfidence } from "./confidence";

const PEAK_SUN_HOURS = [6.2, 5.8, 5.1, 4.1, 3.4, 3.1, 3.3, 4.1, 4.8, 5.4, 5.8, 6.3];

export function applyInventoryToDemandKwh(demandKwh: number, inventory: InventoryItem[]) {
  const annualReduction = inventory.reduce((sum, item) => sum + item.demandReductionKwh, 0);
  return Math.max(0, demandKwh - annualReduction);
}

export function compareScenarios(input: ScenarioInput): ScenarioResult[] {
  const scenarioConfigs = [
    {
      name: "Current state" as const,
      solar: input.solar,
      battery: input.battery,
      capitalCost: 0,
      inventory: input.inventory.filter((item) => item.status === "Existing")
    },
    {
      name: "Solar only" as const,
      solar: { ...input.solar, existing: true, sizeKw: Math.max(input.solar.sizeKw, 15) },
      battery: { ...input.battery, existing: false, sizeKwh: 0 },
      capitalCost: 18500,
      inventory: input.inventory
    },
    {
      name: "Battery only" as const,
      solar: input.solar,
      battery: { ...input.battery, existing: true, sizeKwh: Math.max(input.battery.sizeKwh, 12.5), smartModeEnabled: false },
      capitalCost: 14200,
      inventory: input.inventory
    },
    {
      name: "Solar + battery" as const,
      solar: { ...input.solar, existing: true, sizeKw: Math.max(input.solar.sizeKw, 15) },
      battery: { ...input.battery, existing: true, sizeKwh: Math.max(input.battery.sizeKwh, 12.5), smartModeEnabled: false },
      capitalCost: 32700,
      inventory: input.inventory
    },
    {
      name: "Maximum roof solar" as const,
      solar: { ...input.solar, existing: true, sizeKw: Math.max(input.solar.sizeKw, 22), inverterSizeKw: 15 },
      battery: input.battery,
      capitalCost: 28400,
      inventory: input.inventory
    },
    {
      name: "Smart battery mode" as const,
      solar: input.solar,
      battery: { ...input.battery, existing: true, smartModeEnabled: true },
      capitalCost: 1800,
      inventory: input.inventory
    },
    {
      name: "Energy efficiency upgrade" as const,
      solar: input.solar,
      battery: input.battery,
      capitalCost: 9200,
      inventory: input.inventory
    },
    {
      name: "Full optimisation" as const,
      solar: { ...input.solar, existing: true, sizeKw: Math.max(input.solar.sizeKw, 22), inverterSizeKw: 15 },
      battery: { ...input.battery, existing: true, sizeKwh: Math.max(input.battery.sizeKwh, 20), smartModeEnabled: true },
      capitalCost: 43800,
      inventory: input.inventory
    }
  ];

  const baselineGridImportKwh = input.demand.annualDemand.value;

  const results = scenarioConfigs.map((config) => {
    const supply = forecastSupply({
      demand: input.demand,
      solar: {
        solar: config.solar,
        orientationFactor: orientationFactor(config.solar.orientation),
        peakSunHours: PEAK_SUN_HOURS
      },
      battery: {
        battery: config.battery,
        cyclesPerMonth: config.battery.smartModeEnabled ? 24 : 18
      }
    });
    const bill = calculateAnnualBill({ supply, tariff: input.tariff });
    const annualBill = config.name === "Smart battery mode" ? bill.annualBill.value * 0.92 : bill.annualBill.value;
    const efficiencySaving = config.name === "Energy efficiency upgrade" || config.name === "Full optimisation" ? 720 : 0;
    const adjustedAnnualBill = Math.max(0, annualBill - efficiencySaving);
    const financials = calculateFinancials({
      baselineAnnualBill: input.baselineAnnualBill,
      scenarioAnnualBill: adjustedAnnualBill,
      capitalCost: config.capitalCost,
      expectedLifeYears: 12
    });
    const carbon = calculateCarbonReduction({
      baselineGridImportKwh,
      scenarioGridImportKwh: supply.annualGridImport.value,
      emissionsFactorKgPerKwh: 0.66
    });
    const confidenceScore = calculateScenarioConfidence([
      input.demand.confidenceScore,
      supply.annualGridImport.confidenceScore,
      bill.annualBill.confidenceScore
    ]);

    return {
      name: config.name,
      capitalCost: config.capitalCost,
      annualBill: adjustedAnnualBill,
      annualSavings: financials.annualSaving.value,
      paybackYears: financials.paybackYears.value,
      roiPercent: financials.roiPercent.value,
      gridImportKwh: supply.annualGridImport.value,
      gridExportKwh: supply.annualGridExport.value,
      selfSufficiencyPercent: supply.selfSufficiencyPercent.value,
      solarUtilisationPercent: supply.solarUtilisationPercent.value,
      co2ReductionKg: carbon.co2Reduction.value,
      confidenceScore,
      rankScore: rankScenario({
        annualBill: adjustedAnnualBill,
        annualSavings: financials.annualSaving.value,
        paybackYears: financials.paybackYears.value,
        roiPercent: financials.roiPercent.value,
        selfSufficiencyPercent: supply.selfSufficiencyPercent.value,
        co2ReductionKg: carbon.co2Reduction.value
      })
    };
  });

  return results.sort((a, b) => b.rankScore - a.rankScore);
}

function rankScenario(input: {
  annualBill: number;
  annualSavings: number;
  paybackYears: number;
  roiPercent: number;
  selfSufficiencyPercent: number;
  co2ReductionKg: number;
}) {
  const costScore = Math.max(0, 100 - input.annualBill / 60);
  const savingsScore = Math.min(100, input.annualSavings / 40);
  const paybackScore = input.paybackYears === 0 ? 0 : Math.max(0, 100 - input.paybackYears * 9);
  const roiScore = Math.min(100, Math.max(0, input.roiPercent / 4));
  const selfSufficiencyScore = input.selfSufficiencyPercent;
  const carbonScore = Math.min(100, input.co2ReductionKg / 35);
  return costScore * 0.2 + savingsScore * 0.22 + paybackScore * 0.18 + roiScore * 0.16 + selfSufficiencyScore * 0.14 + carbonScore * 0.1;
}

export function scenarioDeltaInventory(base: InventoryItem[], proposed: InventoryItem[]) {
  return proposed.filter((item) => !base.some((existing) => existing.id === item.id));
}
