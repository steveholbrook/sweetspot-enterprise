import { describe, expect, it } from "vitest";
import { buildDemoModel, demandInput, inventoryItems, solarAsset } from "@/lib/demo-data";
import { forecastDemand } from "@/lib/energy-engine/demand";
import { calculateMonthlySolarGeneration, orientationFactor } from "@/lib/energy-engine/solar";
import { calculateBatteryChargeFromSolar, calculateBatteryDischargeToHousehold } from "@/lib/energy-engine/battery";
import { calculateAnnualBill } from "@/lib/energy-engine/tariffs";
import { calculateFinancials } from "@/lib/energy-engine/financials";
import { calculateCarbonReduction } from "@/lib/energy-engine/carbon";
import { calculateDemandConfidence } from "@/lib/energy-engine/confidence";
import { applyInventoryToDemandKwh, compareScenarios } from "@/lib/energy-engine/scenarios";

describe("energy engine", () => {
  it("calculates a 12-month demand forecast with traceable outputs", () => {
    const forecast = forecastDemand(demandInput);

    expect(forecast.months).toHaveLength(12);
    expect(forecast.annualDemand.value).toBeGreaterThan(10_000);
    expect(forecast.months[0].demand.formula).toContain("Baseline Archetype Demand");
    expect(forecast.confidenceScore).toBeGreaterThan(60);
  });

  it("calculates solar generation using the requested core formula", () => {
    const result = calculateMonthlySolarGeneration(
      {
        solar: solarAsset,
        peakSunHours: [6.2, 5.8, 5.1, 4.1, 3.4, 3.1, 3.3, 4.1, 4.8, 5.4, 5.8, 6.3],
        orientationFactor: orientationFactor(solarAsset.orientation)
      },
      0
    );

    expect(result.value).toBeGreaterThan(2000);
    expect(result.formula).toContain("Solar Capacity kW");
    expect(result.inputs.solarCapacityKw).toBe(15);
  });

  it("calculates battery charge and discharge respecting usable capacity and efficiency", () => {
    const model = buildDemoModel();
    const charge = calculateBatteryChargeFromSolar({
      battery: model.battery,
      cyclesPerMonth: 24,
      solarSurplusKwh: 800,
      nightDemandKwh: 500
    });
    const discharge = calculateBatteryDischargeToHousehold({
      battery: model.battery,
      cyclesPerMonth: 24,
      batteryChargeFromSolarKwh: charge.value
    });

    expect(charge.value).toBeGreaterThan(0);
    expect(discharge.value).toBeCloseTo(charge.value * 0.9, 1);
  });

  it("calculates tariff bills from grid import, supply charges and feed-in credits", () => {
    const model = buildDemoModel();
    const bill = calculateAnnualBill({ supply: model.supply, tariff: model.tariff });

    expect(bill.months).toHaveLength(12);
    expect(bill.annualBill.value).toBeGreaterThan(0);
    expect(bill.months[0].monthlyBill.formula).toContain("Grid Import Cost");
  });

  it("calculates financial outputs", () => {
    const result = calculateFinancials({
      baselineAnnualBill: 6800,
      scenarioAnnualBill: 2600,
      capitalCost: 18_000,
      expectedLifeYears: 12
    });

    expect(result.annualSaving.value).toBe(4200);
    expect(result.paybackYears.value).toBeGreaterThan(4);
    expect(result.roiPercent.value).toBeGreaterThan(100);
  });

  it("calculates carbon reduction", () => {
    const result = calculateCarbonReduction({
      baselineGridImportKwh: 12_000,
      scenarioGridImportKwh: 4200,
      emissionsFactorKgPerKwh: 0.66
    });

    expect(result.co2Reduction.value).toBeCloseTo(5148, 0);
  });

  it("scores confidence from data quality", () => {
    expect(
      calculateDemandConfidence({
        hasConsumptionHistory: true,
        archetypeConfidence: 80,
        majorLoadConfidence: 75,
        manualOverrideCount: 0
      })
    ).toBeGreaterThan(75);
  });

  it("applies inventory impact and ranks scenarios", () => {
    const model = buildDemoModel();
    const reducedDemand = applyInventoryToDemandKwh(model.demand.annualDemand.value, inventoryItems);
    const scenarios = compareScenarios({
      demand: model.demand,
      solar: model.solar,
      battery: model.battery,
      tariff: model.tariff,
      inventory: model.inventory,
      baselineAnnualBill: 6800
    });

    expect(reducedDemand).toBeLessThan(model.demand.annualDemand.value);
    expect(scenarios[0].rankScore).toBeGreaterThanOrEqual(scenarios[1].rankScore);
  });
});
