import { DAYS_IN_MONTH, MONTHS } from "@/lib/constants";
import type { AnnualBillResult, SupplyForecast } from "./types";
import { explained } from "./explainability";
import type { TariffPlan } from "@/lib/types";

export function calculateAnnualBill(input: { supply: SupplyForecast; tariff: TariffPlan }): AnnualBillResult {
  const months = MONTHS.map((month, monthIndex) => {
    const supplyMonth = input.supply.months[monthIndex];
    const daysInMonth = DAYS_IN_MONTH[monthIndex] ?? 30;
    const blendedImportRate =
      input.tariff.tariffType === "flat"
        ? input.tariff.peakRate
        : input.tariff.peakRate * 0.46 + input.tariff.shoulderRate * 0.24 + input.tariff.offPeakRate * 0.3;

    const gridImportCost = explained(
      supplyMonth.gridImport.value * blendedImportRate,
      "AUD",
      "Grid Import x Blended Import Rate",
      { gridImport: supplyMonth.gridImport.value, blendedImportRate },
      "Tariff plan",
      supplyMonth.gridImport.confidenceScore
    );

    const dailySupplyCharge = explained(
      input.tariff.dailySupplyCharge * daysInMonth,
      "AUD",
      "Daily Supply Charge x Days in Month",
      { dailySupplyCharge: input.tariff.dailySupplyCharge, daysInMonth },
      "Tariff plan",
      84
    );

    const feedInCredit = explained(
      supplyMonth.gridExport.value * input.tariff.feedInTariff,
      "AUD",
      "Grid Export x Feed-in Tariff",
      { gridExport: supplyMonth.gridExport.value, feedInTariff: input.tariff.feedInTariff },
      "Tariff plan",
      82,
      input.tariff.feedInTariff < 0 ? ["Negative feed-in tariff means export increases the bill."] : []
    );

    const demandCharges = explained(
      input.tariff.tariffType === "demand" ? Math.max(0, supplyMonth.gridImport.value / daysInMonth / 6) * input.tariff.demandTariff : 0,
      "AUD",
      "Estimated Demand kW x Demand Tariff",
      { tariffType: input.tariff.tariffType, gridImport: supplyMonth.gridImport.value, daysInMonth, demandTariff: input.tariff.demandTariff },
      "Tariff plan",
      input.tariff.tariffType === "demand" ? 58 : 100
    );

    const monthlyBill = explained(
      gridImportCost.value + dailySupplyCharge.value - feedInCredit.value + demandCharges.value,
      "AUD",
      "Grid Import Cost + Daily Supply Charge - Feed-In Credit + Demand Charges",
      {
        gridImportCost: gridImportCost.value,
        dailySupplyCharge: dailySupplyCharge.value,
        feedInCredit: feedInCredit.value,
        demandCharges: demandCharges.value
      },
      "Tariff engine",
      Math.min(gridImportCost.confidenceScore, feedInCredit.confidenceScore)
    );

    return {
      month,
      gridImportCost,
      dailySupplyCharge,
      feedInCredit,
      demandCharges,
      monthlyBill
    };
  });

  const annualBillValue = months.reduce((sum, item) => sum + item.monthlyBill.value, 0);

  return {
    months,
    annualBill: explained(
      annualBillValue,
      "AUD",
      "SUM(Monthly Bill)",
      { months: 12 },
      "Tariff engine",
      months.reduce((sum, item) => sum + item.monthlyBill.confidenceScore, 0) / months.length
    )
  };
}
