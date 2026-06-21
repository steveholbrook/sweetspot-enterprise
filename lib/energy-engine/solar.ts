import { DAYS_IN_MONTH, MONTHS } from "@/lib/constants";
import type { ExplainedNumber, SolarInput } from "./types";
import { explained } from "./explainability";

export function orientationFactor(orientation: string) {
  const factors: Record<string, number> = {
    North: 1,
    "North East": 0.95,
    "North West": 0.95,
    East: 0.88,
    West: 0.86,
    South: 0.62
  };
  return factors[orientation] ?? 0.85;
}

export function degradationFactor(ageYears: number, degradationRate: number) {
  return Math.max(0.72, 1 - ageYears * degradationRate);
}

export function calculateMonthlySolarGeneration(input: SolarInput, monthIndex: number): ExplainedNumber {
  const month = MONTHS[monthIndex] ?? `M${monthIndex + 1}`;
  const daysInMonth = DAYS_IN_MONTH[monthIndex] ?? 30;
  const peakSunHours = input.peakSunHours[monthIndex] ?? 4.2;
  const shadingFactor = 1 - input.solar.shadingPercent / 100;
  const degradation = degradationFactor(input.solar.solarAgeYears, input.solar.degradationRate);
  const value =
    input.solar.sizeKw *
    peakSunHours *
    daysInMonth *
    input.solar.performanceRatio *
    input.orientationFactor *
    shadingFactor *
    degradation;

  return explained(
    value,
    "kWh",
    "Solar Capacity kW x Peak Sun Hours x Days in Month x Performance Ratio x Orientation Factor x Shading Factor x Degradation Factor",
    {
      solarCapacityKw: input.solar.sizeKw,
      peakSunHours,
      daysInMonth,
      performanceRatio: input.solar.performanceRatio,
      orientationFactor: input.orientationFactor,
      shadingFactor,
      degradationFactor: degradation,
      month
    },
    "Solar forecast assumptions",
    input.solar.shadingPercent > 25 ? 58 : 78,
    input.solar.shadingPercent > 25 ? ["High shading should be confirmed using aerial imagery or a site visit."] : []
  );
}

export function calculateAnnualSolarGeneration(input: SolarInput) {
  return MONTHS.map((_, index) => calculateMonthlySolarGeneration(input, index)).reduce((sum, item) => sum + item.value, 0);
}
