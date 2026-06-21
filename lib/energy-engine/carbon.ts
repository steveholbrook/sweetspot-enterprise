import type { CarbonResult } from "./types";
import { explained } from "./explainability";

export function calculateCarbonReduction(input: {
  baselineGridImportKwh: number;
  scenarioGridImportKwh: number;
  emissionsFactorKgPerKwh: number;
}): CarbonResult {
  const baseline = input.baselineGridImportKwh * input.emissionsFactorKgPerKwh;
  const scenario = input.scenarioGridImportKwh * input.emissionsFactorKgPerKwh;

  return {
    baselineGridEmissions: explained(
      baseline,
      "kg CO2-e",
      "Baseline Grid Import x CO2 Emissions Factor",
      { baselineGridImportKwh: input.baselineGridImportKwh, emissionsFactorKgPerKwh: input.emissionsFactorKgPerKwh },
      "Carbon assumption",
      68
    ),
    scenarioGridEmissions: explained(
      scenario,
      "kg CO2-e",
      "Scenario Grid Import x CO2 Emissions Factor",
      { scenarioGridImportKwh: input.scenarioGridImportKwh, emissionsFactorKgPerKwh: input.emissionsFactorKgPerKwh },
      "Carbon assumption",
      68
    ),
    co2Reduction: explained(
      baseline - scenario,
      "kg CO2-e",
      "Baseline Grid Emissions - Scenario Grid Emissions",
      { baselineGridEmissions: baseline, scenarioGridEmissions: scenario },
      "Carbon engine",
      68
    )
  };
}
