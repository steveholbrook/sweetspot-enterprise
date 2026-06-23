import { describe, expect, it } from "vitest";
import { buildFourLoadModel, runSizingEngine } from "@/lib/sizing-engine/core";
import { catalogueProducts, canSelectProduct } from "@/lib/catalogue/products";

describe("new assessment sizing engine", () => {
  it("builds a four-load model with a visible source and confidence", () => {
    const model = buildFourLoadModel({ source: "manual", dailyKwh: 20, futureEv: true });
    expect(model.source).toBe("manual");
    expect(model.confidence).toBe("medium");
    expect(model.futureEvKwhPerDay).toBeGreaterThan(0);
  });
  it("can warn against buying a battery when utilisation is weak", () => {
    const model = buildFourLoadModel({ source: "manual", dailyKwh: 8 });
    const result = runSizingEngine(model, { productIds: ["solar-6-6", "battery-13-5"], solarKw: 6.6, batteryKwh: 13.5 });
    expect(result.recommendation.warnings.join(" ")).toMatch(/Do not buy a battery yet/);
  });
  it("prevents battery selection before panels", () => {
    const battery = catalogueProducts.find((product) => product.productClass === "battery")!;
    expect(canSelectProduct([], battery)).toBe(false);
  });
});
