import type { FourLoadModel, RecommendationModel, ScenarioResult, SelectedInventory } from "./types";

export const demoFourLoadModel: FourLoadModel = {
  daytimeFlexibleKwhPerDay: 8,
  eveningFixedKwhPerDay: 10,
  hotWaterHeatingCoolingKwhPerDay: 7,
  futureEvKwhPerDay: 4,
  source: "demo",
  confidence: "medium",
  assumptions: ["Demo profile seeded from 60 Moreham Street", "Controlled load can shift into solar hours", "Future EV charging is optional and editable"]
};

export function annualDemand(load: FourLoadModel) {
  return 365 * (load.daytimeFlexibleKwhPerDay + load.eveningFixedKwhPerDay + load.hotWaterHeatingCoolingKwhPerDay + load.futureEvKwhPerDay);
}

export function runScenarioModel(load: FourLoadModel, inventory: SelectedInventory): ScenarioResult[] {
  const demand = annualDemand(load);
  const solarGeneration = inventory.solarKw * 1420;
  const usableBattery = Math.min(inventory.batteryKwh * 260, Math.max(0, solarGeneration - demand * 0.35));
  const exportKwh = Math.max(0, solarGeneration - demand * 0.55 - usableBattery * 0.6);
  const currentCost = demand * 0.34 + 365 * 1.05;
  const solarOnlyCost = Math.max(0, demand - solarGeneration * 0.48) * 0.34 + 365 * 1.05 - exportKwh * 0.06;
  const solarBatteryCost = Math.max(0, demand - solarGeneration * 0.48 - usableBattery) * 0.34 + 365 * 1.05 - exportKwh * 0.06;
  const tariffCost = solarBatteryCost * 0.9;
  return [
    { scenarioId: "current", label: "Current state", gridImportKwh: demand, solarGenerationKwh: 0, batteryDischargeKwh: 0, exportKwh: 0, totalCost: currentCost, annualSavings: 0 },
    { scenarioId: "solar-only", label: "Solar only", gridImportKwh: Math.max(0, demand - solarGeneration * 0.48), solarGenerationKwh: solarGeneration, batteryDischargeKwh: 0, exportKwh, totalCost: solarOnlyCost, annualSavings: currentCost - solarOnlyCost },
    { scenarioId: "solar-battery", label: "Solar + battery", gridImportKwh: Math.max(0, demand - solarGeneration * 0.48 - usableBattery), solarGenerationKwh: solarGeneration, batteryDischargeKwh: usableBattery, exportKwh, totalCost: solarBatteryCost, annualSavings: currentCost - solarBatteryCost },
    { scenarioId: "tariff-optimisation", label: "Tariff optimisation", gridImportKwh: Math.max(0, demand - solarGeneration * 0.48 - usableBattery), solarGenerationKwh: solarGeneration, batteryDischargeKwh: usableBattery, exportKwh, totalCost: tariffCost, annualSavings: currentCost - tariffCost }
  ];
}

export function recommend(load: FourLoadModel, inventory: SelectedInventory): RecommendationModel {
  const scenarios = runScenarioModel(load, inventory);
  const current = scenarios[0];
  const best = scenarios.slice(1).sort((a, b) => b.annualSavings - a.annualSavings)[0] ?? current;
  const capex = inventory.solarKw * 1050 + inventory.batteryKwh * 950;
  const batteryUtilisation = inventory.batteryKwh ? Math.min(0.92, best.batteryDischargeKwh / (inventory.batteryKwh * 365)) : 0;
  const batteryWeak = inventory.batteryKwh > 0 && batteryUtilisation < 0.45;
  const savings = Math.max(0, best.annualSavings);
  return {
    recommendedSolarKw: inventory.solarKw || 6.6,
    recommendedBatteryKwh: batteryWeak ? 0 : inventory.batteryKwh,
    recommendedInverterKw: Math.min(10, Math.max(5, inventory.solarKw * 0.75)),
    selectedScenarioId: batteryWeak ? "solar-only" : best.scenarioId,
    estimatedAnnualBillCurrent: current.totalCost,
    estimatedAnnualBillProposed: batteryWeak ? scenarios[1].totalCost : best.totalCost,
    estimatedAnnualSavings: batteryWeak ? scenarios[1].annualSavings : savings,
    simplePaybackYears: savings > 0 ? capex / savings : null,
    tenYearNetBenefit: savings * 10 - capex,
    irrOrRoi: capex > 0 ? (savings * 10 - capex) / capex : 0,
    exportEarnings: best.exportKwh * 0.06,
    batteryUtilisation,
    blackoutBackupValue: inventory.batteryKwh ? 450 : 0,
    confidenceRating: load.confidence,
    assumptions: [...load.assumptions, "Solar compared at 6.6 kW, 10 kW and 15 kW", "Export limit and seasonal mismatch applied in simplified release model"],
    warnings: batteryWeak ? ["Do not buy a battery yet: utilisation is too low for the selected demand profile."] : [],
    rankingTags: batteryWeak ? ["Best financial option", "Not recommended option"] : ["Best financial option", "Best environmental option"]
  };
}
