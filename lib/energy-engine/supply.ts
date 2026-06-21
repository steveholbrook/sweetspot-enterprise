import { MONTHS } from "@/lib/constants";
import type { BatteryInput, DemandForecast, SolarInput, SupplyForecast } from "./types";
import { calculateBatteryChargeFromSolar, calculateBatteryDischargeToHousehold } from "./battery";
import { explained, weightedAverage } from "./explainability";
import { calculateMonthlySolarGeneration } from "./solar";

export function forecastSupply(input: {
  demand: DemandForecast;
  solar: SolarInput;
  battery: BatteryInput;
}): SupplyForecast {
  const months = MONTHS.map((month, monthIndex) => {
    const demandMonth = input.demand.months[monthIndex];
    const solarGeneration = calculateMonthlySolarGeneration(input.solar, monthIndex);
    const directSolarSelfConsumption = explained(
      Math.min(solarGeneration.value, demandMonth.daytimeDemand.value),
      "kWh",
      "MIN(Monthly Solar Generation, Daytime Demand)",
      { monthlySolarGeneration: solarGeneration.value, daytimeDemand: demandMonth.daytimeDemand.value },
      "Supply engine",
      weightedAverage([
        { score: solarGeneration.confidenceScore, weight: 1 },
        { score: demandMonth.daytimeDemand.confidenceScore, weight: 1 }
      ])
    );

    const solarSurplus = explained(
      Math.max(0, solarGeneration.value - directSolarSelfConsumption.value),
      "kWh",
      "Monthly Solar Generation - Direct Solar Self-Consumption",
      {
        monthlySolarGeneration: solarGeneration.value,
        directSolarSelfConsumption: directSolarSelfConsumption.value
      },
      "Supply engine",
      directSolarSelfConsumption.confidenceScore
    );

    const batteryChargeFromSolar = calculateBatteryChargeFromSolar({
      ...input.battery,
      solarSurplusKwh: solarSurplus.value,
      nightDemandKwh: demandMonth.nightDemand.value
    });

    const batteryDischargeToHousehold = calculateBatteryDischargeToHousehold({
      ...input.battery,
      batteryChargeFromSolarKwh: batteryChargeFromSolar.value
    });

    const gridImportValue = Math.max(
      0,
      demandMonth.demand.value - directSolarSelfConsumption.value - batteryDischargeToHousehold.value
    );
    const gridImport = explained(
      gridImportValue,
      "kWh",
      "Monthly Demand - Direct Solar Self-Consumption - Battery Discharge To Household",
      {
        monthlyDemand: demandMonth.demand.value,
        directSolarSelfConsumption: directSolarSelfConsumption.value,
        batteryDischargeToHousehold: batteryDischargeToHousehold.value
      },
      "Supply engine",
      weightedAverage([
        { score: demandMonth.demand.confidenceScore, weight: 2 },
        { score: solarGeneration.confidenceScore, weight: 1 },
        { score: batteryDischargeToHousehold.confidenceScore, weight: 1 }
      ])
    );

    const gridExport = explained(
      Math.max(0, solarGeneration.value - directSolarSelfConsumption.value - batteryChargeFromSolar.value),
      "kWh",
      "Monthly Solar Generation - Direct Solar Self-Consumption - Battery Charge From Solar",
      {
        monthlySolarGeneration: solarGeneration.value,
        directSolarSelfConsumption: directSolarSelfConsumption.value,
        batteryChargeFromSolar: batteryChargeFromSolar.value
      },
      "Supply engine",
      gridImport.confidenceScore
    );

    const solarUtilisationPercent = explained(
      solarGeneration.value === 0
        ? 0
        : ((directSolarSelfConsumption.value + batteryChargeFromSolar.value) / solarGeneration.value) * 100,
      "%",
      "(Direct Solar Self-Consumption + Battery Charge From Solar) / Monthly Solar Generation x 100",
      {
        directSolarSelfConsumption: directSolarSelfConsumption.value,
        batteryChargeFromSolar: batteryChargeFromSolar.value,
        monthlySolarGeneration: solarGeneration.value
      },
      "Supply engine",
      gridImport.confidenceScore
    );

    const gridReliancePercent = explained(
      demandMonth.demand.value === 0 ? 0 : (gridImport.value / demandMonth.demand.value) * 100,
      "%",
      "Grid Import / Monthly Demand x 100",
      { gridImport: gridImport.value, monthlyDemand: demandMonth.demand.value },
      "Supply engine",
      gridImport.confidenceScore
    );

    const selfSufficiencyPercent = explained(
      Math.max(0, 100 - gridReliancePercent.value),
      "%",
      "100 - Grid Reliance %",
      { gridReliancePercent: gridReliancePercent.value },
      "Supply engine",
      gridImport.confidenceScore
    );

    return {
      month,
      demandKwh: demandMonth.demand.value,
      solarGeneration,
      directSolarSelfConsumption,
      solarSurplus,
      batteryChargeFromSolar,
      batteryDischargeToHousehold,
      gridImport,
      gridExport,
      solarUtilisationPercent,
      gridReliancePercent,
      selfSufficiencyPercent
    };
  });

  const annualSolarGeneration = months.reduce((sum, item) => sum + item.solarGeneration.value, 0);
  const annualBatteryContribution = months.reduce((sum, item) => sum + item.batteryDischargeToHousehold.value, 0);
  const annualGridImport = months.reduce((sum, item) => sum + item.gridImport.value, 0);
  const annualGridExport = months.reduce((sum, item) => sum + item.gridExport.value, 0);
  const annualDemand = months.reduce((sum, item) => sum + item.demandKwh, 0);
  const confidence = weightedAverage(months.map((item) => ({ score: item.gridImport.confidenceScore, weight: 1 })));

  return {
    months,
    annualSolarGeneration: explained(annualSolarGeneration, "kWh", "SUM(Monthly Solar Generation)", { months: 12 }, "Supply engine", confidence),
    annualBatteryContribution: explained(annualBatteryContribution, "kWh", "SUM(Monthly Battery Discharge To Household)", { months: 12 }, "Supply engine", confidence),
    annualGridImport: explained(annualGridImport, "kWh", "SUM(Monthly Grid Import)", { months: 12 }, "Supply engine", confidence),
    annualGridExport: explained(annualGridExport, "kWh", "SUM(Monthly Grid Export)", { months: 12 }, "Supply engine", confidence),
    solarUtilisationPercent: explained(
      annualSolarGeneration === 0 ? 0 : ((annualSolarGeneration - annualGridExport) / annualSolarGeneration) * 100,
      "%",
      "(Annual Solar Generation - Annual Grid Export) / Annual Solar Generation x 100",
      { annualSolarGeneration, annualGridExport },
      "Supply engine",
      confidence
    ),
    gridReliancePercent: explained(
      annualDemand === 0 ? 0 : (annualGridImport / annualDemand) * 100,
      "%",
      "Annual Grid Import / Annual Demand x 100",
      { annualGridImport, annualDemand },
      "Supply engine",
      confidence
    ),
    selfSufficiencyPercent: explained(
      annualDemand === 0 ? 0 : ((annualDemand - annualGridImport) / annualDemand) * 100,
      "%",
      "(Annual Demand - Annual Grid Import) / Annual Demand x 100",
      { annualDemand, annualGridImport },
      "Supply engine",
      confidence
    )
  };
}
