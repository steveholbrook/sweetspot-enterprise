import type { BatteryInput, ExplainedNumber } from "./types";
import { explained } from "./explainability";

export function usableBatteryCapacityKwh(input: BatteryInput): ExplainedNumber {
  const value = input.battery.sizeKwh * (input.battery.usableCapacityPercent / 100) * (1 - input.battery.reservePercent / 100);

  return explained(
    value,
    "kWh",
    "Battery Size kWh x Usable Capacity % x (1 - Reserve %)",
    {
      batterySizeKwh: input.battery.sizeKwh,
      usableCapacityPercent: input.battery.usableCapacityPercent,
      reservePercent: input.battery.reservePercent
    },
    "Battery asset assumptions",
    input.battery.existing ? 82 : 70
  );
}

export function calculateBatteryChargeFromSolar(input: BatteryInput & { solarSurplusKwh: number; nightDemandKwh: number }): ExplainedNumber {
  if (!input.battery.existing || input.battery.sizeKwh <= 0) {
    return explained(
      0,
      "kWh",
      "No battery installed",
      { batteryInstalled: input.battery.existing },
      "Battery asset assumptions",
      100
    );
  }

  const usableCapacity = usableBatteryCapacityKwh(input);
  const cycleCapacity = usableCapacity.value * input.cyclesPerMonth;
  const nightDemandBeforeEfficiency = input.nightDemandKwh / (input.battery.roundTripEfficiencyPercent / 100);
  const value = Math.max(0, Math.min(input.solarSurplusKwh, cycleCapacity, nightDemandBeforeEfficiency));

  return explained(
    value,
    "kWh",
    "MIN(Solar Surplus, Battery Usable Capacity x Battery Cycles per Month, Night Demand / Round Trip Efficiency)",
    {
      solarSurplusKwh: input.solarSurplusKwh,
      usableCapacityKwh: usableCapacity.value,
      cyclesPerMonth: input.cyclesPerMonth,
      nightDemandKwh: input.nightDemandKwh,
      roundTripEfficiencyPercent: input.battery.roundTripEfficiencyPercent
    },
    "Battery simulation",
    usableCapacity.confidenceScore
  );
}

export function calculateBatteryDischargeToHousehold(input: BatteryInput & { batteryChargeFromSolarKwh: number }): ExplainedNumber {
  const value = input.batteryChargeFromSolarKwh * (input.battery.roundTripEfficiencyPercent / 100);

  return explained(
    value,
    "kWh",
    "Battery Charge From Solar x Round Trip Efficiency",
    {
      batteryChargeFromSolarKwh: input.batteryChargeFromSolarKwh,
      roundTripEfficiencyPercent: input.battery.roundTripEfficiencyPercent
    },
    "Battery simulation",
    input.battery.existing ? 82 : 70
  );
}

export function smartBatteryRecommendation(input: {
  priceNow: number;
  forecastPeakPrice: number;
  forecastLowPrice: number;
  solarSurplusExpected: boolean;
  feedInTariff: number;
  reservePercent: number;
}) {
  const shouldGridCharge = input.forecastLowPrice <= 0.08 || input.forecastLowPrice < input.priceNow * 0.45;
  const shouldDischargePeak = input.forecastPeakPrice > input.priceNow * 1.2;
  const shouldAvoidExport = input.feedInTariff < 0;

  return {
    mode: shouldGridCharge ? "Grid-charge during low-price window" : "Solar-first charge",
    recommendedChargeWindow: shouldGridCharge ? "12:00 am to 3:00 am" : "10:30 am to 2:30 pm",
    recommendedDischargeWindow: shouldDischargePeak ? "5:00 pm to 9:00 pm" : "Keep reserve for evening load",
    rules: [
      "Charge from solar when solar surplus exists.",
      shouldGridCharge ? "Charge from grid when price is low or negative." : "Do not grid charge unless the price drops.",
      "Discharge to household during peak price periods.",
      `Preserve reserve level at ${input.reservePercent}%.`,
      shouldAvoidExport ? "Avoid export because feed-in price is negative." : "Export only when profitable and permitted."
    ],
    estimatedSavingsKwhEquivalent: shouldGridCharge || shouldDischargePeak ? 7.4 : 3.1
  };
}
