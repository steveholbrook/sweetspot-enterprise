import type { ExplainedNumber } from "./types";

export function explained(
  value: number,
  unit: string,
  formula: string,
  inputs: ExplainedNumber["inputs"],
  source: string,
  confidenceScore: number,
  warnings: string[] = []
): ExplainedNumber {
  return {
    value: Number.isFinite(value) ? Number(value.toFixed(4)) : 0,
    unit,
    formula,
    inputs,
    source,
    confidenceScore: clampConfidence(confidenceScore),
    warnings
  };
}

export function clampConfidence(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function confidenceLabel(score: number) {
  if (score >= 80) return "High";
  if (score >= 55) return "Medium";
  return "Low";
}

export function weightedAverage(values: Array<{ score: number; weight: number }>) {
  const weight = values.reduce((sum, item) => sum + item.weight, 0);
  if (weight === 0) return 0;
  return clampConfidence(values.reduce((sum, item) => sum + item.score * item.weight, 0) / weight);
}
