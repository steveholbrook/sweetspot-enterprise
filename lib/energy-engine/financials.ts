import type { FinancialResult } from "./types";
import { explained } from "./explainability";

export function calculateFinancials(input: {
  baselineAnnualBill: number;
  scenarioAnnualBill: number;
  capitalCost: number;
  expectedLifeYears: number;
}): FinancialResult {
  const annualSaving = input.baselineAnnualBill - input.scenarioAnnualBill;
  const lifetimeSavings = annualSaving * input.expectedLifeYears;
  const paybackYears = annualSaving <= 0 ? 0 : input.capitalCost / annualSaving;
  const roiPercent = input.capitalCost <= 0 ? 0 : ((lifetimeSavings - input.capitalCost) / input.capitalCost) * 100;

  return {
    annualSaving: explained(
      annualSaving,
      "AUD/year",
      "Baseline Annual Bill - Scenario Annual Bill",
      { baselineAnnualBill: input.baselineAnnualBill, scenarioAnnualBill: input.scenarioAnnualBill },
      "Financial engine",
      76,
      annualSaving <= 0 ? ["Scenario does not produce annual bill savings under current assumptions."] : []
    ),
    paybackYears: explained(
      paybackYears,
      "years",
      "Capital Cost / Annual Saving",
      { capitalCost: input.capitalCost, annualSaving },
      "Financial engine",
      annualSaving > 0 ? 74 : 40
    ),
    roiPercent: explained(
      roiPercent,
      "%",
      "((Lifetime Savings - Capital Cost) / Capital Cost) x 100",
      { lifetimeSavings, capitalCost: input.capitalCost },
      "Financial engine",
      72
    ),
    lifetimeSavings: explained(
      lifetimeSavings,
      "AUD",
      "Annual Saving x Expected Life",
      { annualSaving, expectedLifeYears: input.expectedLifeYears },
      "Financial engine",
      72
    )
  };
}
