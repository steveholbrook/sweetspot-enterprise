import { describe, expect, it } from "vitest";
import { normaliseInventory } from "@/lib/sizing-engine/catalogue";
import { demoFourLoadModel, recommend, runScenarioModel } from "@/lib/sizing-engine";

describe("new Sweet Spot sizing engine", () => {
  it("clears battery selections when no solar is selected", () => {
    expect(normaliseInventory(["battery-10"]).productIds).toEqual([]);
  });

  it("returns cost and kWh flow for all comparison scenarios", () => {
    const results = runScenarioModel(demoFourLoadModel, normaliseInventory(["solar-10", "battery-10"]));
    expect(results.map((r) => r.scenarioId)).toEqual(["current", "solar-only", "solar-battery", "tariff-optimisation"]);
    expect(results.every((r) => typeof r.gridImportKwh === "number" && typeof r.totalCost === "number")).toBe(true);
  });

  it("can recommend not buying an under-utilised battery", () => {
    const rec = recommend({ ...demoFourLoadModel, daytimeFlexibleKwhPerDay: 1, eveningFixedKwhPerDay: 1, hotWaterHeatingCoolingKwhPerDay: 1, futureEvKwhPerDay: 0 }, normaliseInventory(["solar-15", "battery-13-5"]));
    expect(rec.warnings.join(" ")).toContain("Do not buy a battery yet");
  });
});
