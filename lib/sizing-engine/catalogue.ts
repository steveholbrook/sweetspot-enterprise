import type { CatalogueProduct, SelectedInventory } from "./types";

export const catalogueProducts: CatalogueProduct[] = [
  { productId: "solar-6-6", productClass: "solarPanel", supplier: "Open catalogue", model: "6.6 kW array", displayName: "6.6 kW solar", status: "active", compatibleWith: ["battery-10"], requires: [], capex: 7200, performanceAssumptions: { solarKw: 6.6 }, sortOrder: 10 },
  { productId: "solar-10", productClass: "solarPanel", supplier: "Open catalogue", model: "10 kW array", displayName: "10 kW solar", status: "active", compatibleWith: ["battery-10", "battery-13-5"], requires: [], capex: 10500, performanceAssumptions: { solarKw: 10 }, sortOrder: 20 },
  { productId: "solar-15", productClass: "solarPanel", supplier: "Open catalogue", model: "15 kW array", displayName: "15 kW solar", status: "active", compatibleWith: ["battery-13-5"], requires: [], capex: 15800, performanceAssumptions: { solarKw: 15 }, sortOrder: 30 },
  { productId: "battery-10", productClass: "battery", supplier: "Open catalogue", model: "10 kWh battery", displayName: "10 kWh battery", status: "active", compatibleWith: ["solar-6-6", "solar-10"], requires: ["solarPanel"], capex: 9800, performanceAssumptions: { batteryKwh: 10 }, sortOrder: 40 },
  { productId: "battery-13-5", productClass: "battery", supplier: "Open catalogue", model: "13.5 kWh battery", displayName: "13.5 kWh battery", status: "active", compatibleWith: ["solar-10", "solar-15"], requires: ["solarPanel"], capex: 13200, performanceAssumptions: { batteryKwh: 13.5 }, sortOrder: 50 }
];

export function normaliseInventory(productIds: string[]): SelectedInventory {
  const selected = catalogueProducts.filter((product) => productIds.includes(product.productId));
  const hasSolar = selected.some((product) => product.productClass === "solarPanel");
  const allowed = hasSolar ? selected : selected.filter((product) => product.productClass !== "battery");
  return {
    productIds: allowed.map((product) => product.productId),
    solarKw: allowed.reduce((total, product) => total + (Number(product.performanceAssumptions.solarKw) || 0), 0),
    batteryKwh: allowed.reduce((total, product) => total + (Number(product.performanceAssumptions.batteryKwh) || 0), 0)
  };
}
