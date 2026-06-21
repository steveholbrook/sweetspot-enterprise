import { DAYS_IN_MONTH, MONTHS } from "@/lib/constants";
import type { DemandForecast, DemandInput, MonthlyDemandResult } from "./types";
import { calculateDemandConfidence } from "./confidence";
import { explained, weightedAverage } from "./explainability";

export function calculateMonthlyDemand(input: DemandInput, monthIndex: number): MonthlyDemandResult {
  const month = MONTHS[monthIndex] ?? `M${monthIndex + 1}`;
  const baselineMonthlyKwh = input.baselineMonthlyKwh[monthIndex] ?? 0;
  const floorAreaRatio = safeRatio(input.floorAreaM2, input.referenceFloorAreaM2);
  const occupantDelta = input.occupants - input.referenceOccupants;
  const workFromHomeFactor = 1 + input.workFromHomeDays * 0.012;
  const seasonalFactor = input.seasonalFactors[monthIndex] ?? 1;
  const manualOverrideKwh = input.manualOverrides?.[monthIndex] ?? 0;

  const baseline = explained(
    baselineMonthlyKwh,
    "kWh",
    "Baseline Archetype Demand",
    { baselineMonthlyKwh, month },
    "Archetype assumption",
    76
  );

  const propertyAdjustmentValue = baselineMonthlyKwh * (floorAreaRatio - 1) * 0.38;
  const propertyAdjustment = explained(
    propertyAdjustmentValue,
    "kWh",
    "Baseline Archetype Demand x (Floor Area Ratio - 1) x 0.38",
    { baselineMonthlyKwh, floorAreaM2: input.floorAreaM2, referenceFloorAreaM2: input.referenceFloorAreaM2, floorAreaRatio },
    "Floor area input",
    72,
    floorAreaRatio > 1.6 ? ["Large floor area increases uncertainty unless insulation is confirmed."] : []
  );

  const occupancyAdjustmentValue = baselineMonthlyKwh * occupantDelta * 0.075 * workFromHomeFactor;
  const occupancyAdjustment = explained(
    occupancyAdjustmentValue,
    "kWh",
    "Baseline Archetype Demand x Occupant Delta x 0.075 x Work From Home Factor",
    { baselineMonthlyKwh, occupants: input.occupants, referenceOccupants: input.referenceOccupants, occupantDelta, workFromHomeDays: input.workFromHomeDays, workFromHomeFactor },
    "Occupancy inputs",
    74
  );

  const majorLoadAdjustmentValue = input.majorLoads.reduce((sum, load) => {
    if (!load.present) return sum;
    const customOrDefault = load.customUsageKwhPerMonth ?? load.defaultUsageKwhPerMonth;
    const loadSeasonalFactor = load.seasonalFactors[monthIndex] ?? 1;
    return sum + customOrDefault * loadSeasonalFactor;
  }, 0);

  const majorLoadConfidence = input.majorLoads.length
    ? input.majorLoads.reduce((sum, load) => sum + load.confidenceScore, 0) / input.majorLoads.length
    : 65;

  const majorLoadAdjustment = explained(
    majorLoadAdjustmentValue,
    "kWh",
    "SUM(Present Major Load Usage x Seasonal Factor)",
    { presentMajorLoads: input.majorLoads.filter((load) => load.present).length, month },
    "Major load profiles",
    majorLoadConfidence
  );

  const seasonalAdjustmentValue = (baselineMonthlyKwh + propertyAdjustmentValue + occupancyAdjustmentValue) * (seasonalFactor - 1);
  const seasonalAdjustment = explained(
    seasonalAdjustmentValue,
    "kWh",
    "(Baseline + Property Adjustment + Occupancy Adjustment) x (Seasonal Factor - 1)",
    { baselineMonthlyKwh, propertyAdjustmentValue, occupancyAdjustmentValue, seasonalFactor },
    "Seasonal assumption",
    70
  );

  const manualOverride = explained(
    manualOverrideKwh,
    "kWh",
    "Manual Override",
    { manualOverrideKwh },
    manualOverrideKwh === 0 ? "No manual override" : "User override",
    manualOverrideKwh === 0 ? 100 : 60,
    manualOverrideKwh !== 0 ? ["Manual override should be supported by a bill or meter record."] : []
  );

  const demandValue = Math.max(
    0,
    baseline.value +
      propertyAdjustment.value +
      occupancyAdjustment.value +
      majorLoadAdjustment.value +
      seasonalAdjustment.value +
      manualOverride.value
  );

  const demandConfidence = weightedAverage([
    { score: baseline.confidenceScore, weight: 2 },
    { score: propertyAdjustment.confidenceScore, weight: 1 },
    { score: occupancyAdjustment.confidenceScore, weight: 1 },
    { score: majorLoadAdjustment.confidenceScore, weight: 2 },
    { score: seasonalAdjustment.confidenceScore, weight: 1 },
    { score: manualOverride.confidenceScore, weight: 1 }
  ]);

  const demand = explained(
    demandValue,
    "kWh",
    "Baseline Archetype Demand + Property Adjustment + Occupancy Adjustment + Major Load Adjustment + Seasonal Adjustment + Manual Override",
    {
      baseline: baseline.value,
      propertyAdjustment: propertyAdjustment.value,
      occupancyAdjustment: occupancyAdjustment.value,
      majorLoadAdjustment: majorLoadAdjustment.value,
      seasonalAdjustment: seasonalAdjustment.value,
      manualOverride: manualOverride.value
    },
    "Sweet Spot demand engine",
    demandConfidence
  );

  const daytimeShare = Math.min(0.64, 0.38 + input.workFromHomeDays * 0.025);
  const daytimeDemand = explained(
    demandValue * daytimeShare,
    "kWh",
    "Monthly Demand x Daytime Demand Share",
    { monthlyDemand: demandValue, daytimeShare },
    "Occupancy schedule assumption",
    demandConfidence
  );
  const nightDemand = explained(
    demandValue - daytimeDemand.value,
    "kWh",
    "Monthly Demand - Daytime Demand",
    { monthlyDemand: demandValue, daytimeDemand: daytimeDemand.value },
    "Demand engine",
    demandConfidence
  );

  return {
    month,
    monthIndex,
    baseline,
    propertyAdjustment,
    occupancyAdjustment,
    majorLoadAdjustment,
    seasonalAdjustment,
    manualOverride,
    demand,
    daytimeDemand,
    nightDemand
  };
}

export function forecastDemand(input: DemandInput): DemandForecast {
  const months = MONTHS.map((_, index) => calculateMonthlyDemand(input, index));
  const annualKwh = months.reduce((sum, item) => sum + item.demand.value, 0);
  const totalDays = DAYS_IN_MONTH.reduce((sum, days) => sum + days, 0);
  const sorted = [...months].sort((a, b) => b.demand.value - a.demand.value);
  const confidenceScore = calculateDemandConfidence({
    hasConsumptionHistory: false,
    archetypeConfidence: 76,
    majorLoadConfidence: input.majorLoads.length
      ? input.majorLoads.reduce((sum, load) => sum + load.confidenceScore, 0) / input.majorLoads.length
      : 65,
    manualOverrideCount: Object.keys(input.manualOverrides ?? {}).length
  });

  return {
    months,
    annualDemand: explained(
      annualKwh,
      "kWh",
      "SUM(Monthly Demand)",
      { months: 12 },
      "Sweet Spot demand engine",
      confidenceScore
    ),
    averageDailyDemand: explained(
      annualKwh / totalDays,
      "kWh/day",
      "Annual Demand / 365",
      { annualKwh, days: totalDays },
      "Sweet Spot demand engine",
      confidenceScore
    ),
    peakMonth: sorted[0]?.month ?? "n/a",
    lowestMonth: sorted[sorted.length - 1]?.month ?? "n/a",
    confidenceScore
  };
}

function safeRatio(value: number, reference: number) {
  if (!Number.isFinite(value) || !Number.isFinite(reference) || reference === 0) return 1;
  return value / reference;
}
