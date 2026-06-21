import { clampConfidence, weightedAverage } from "./explainability";

export function calculateDemandConfidence(input: {
  hasConsumptionHistory: boolean;
  archetypeConfidence: number;
  majorLoadConfidence: number;
  manualOverrideCount: number;
}) {
  const base = weightedAverage([
    { score: input.hasConsumptionHistory ? 92 : 68, weight: 3 },
    { score: input.archetypeConfidence, weight: 2 },
    { score: input.majorLoadConfidence, weight: 2 }
  ]);

  return clampConfidence(base - input.manualOverrideCount * 2);
}

export function calculateSupplyConfidence(input: {
  addressConfidence: number;
  solarDataConfidence: number;
  tariffConfidence: number;
  batteryConfidence: number;
}) {
  return weightedAverage([
    { score: input.addressConfidence, weight: 2 },
    { score: input.solarDataConfidence, weight: 3 },
    { score: input.tariffConfidence, weight: 2 },
    { score: input.batteryConfidence, weight: 1 }
  ]);
}

export function calculateScenarioConfidence(scores: number[]) {
  if (scores.length === 0) return 0;
  return clampConfidence(scores.reduce((sum, score) => sum + score, 0) / scores.length);
}
