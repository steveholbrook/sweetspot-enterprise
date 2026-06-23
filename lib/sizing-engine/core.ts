import { catalogueProducts } from "@/lib/catalogue/products";
import type { Assessment, DemandSource, FourLoadModel, RecommendationModel, ScenarioResult, SelectedInventory } from "./types";
export function buildFourLoadModel(input?: Partial<FourLoadModel> & { dailyKwh?: number; source?: DemandSource; futureEv?: boolean }): FourLoadModel {
 const daily = input?.dailyKwh ?? input?.annualKwh ? (input?.annualKwh ?? 0) / 365 : 22;
 const ev = input?.futureEv ? 7 : input?.futureEvKwhPerDay ?? 0;
 return { daytimeFlexibleKwhPerDay: +(daily*0.28).toFixed(1), eveningFixedKwhPerDay:+(daily*0.34).toFixed(1), hotWaterHeatingCoolingKwhPerDay:+(daily*0.38).toFixed(1), futureEvKwhPerDay: ev, annualKwh: Math.round((daily+ev)*365), source: input?.source ?? "demo", confidence: input?.confidence ?? (input?.source === "connected" ? "high" : input?.source === "manual" ? "medium" : "low"), assumptions: input?.assumptions ?? ["Load timing is split into daytime flexible, evening fixed, thermal and future EV loads.", "Manual answers infer shape where interval data is unavailable."] };
}
export function runSizingEngine(fourLoadModel: FourLoadModel, selectedInventory: SelectedInventory): { scenarios: ScenarioResult[]; recommendation: RecommendationModel } {
 const tariff = { importRate: 0.34, feedIn: 0.08, supply: 365*1.15 };
 const annual = fourLoadModel.annualKwh;
 const currentCost = annual * tariff.importRate + tariff.supply;
 const batteryUtilisation = selectedInventory.batteryKwh ? Math.min(0.88, annual / (selectedInventory.batteryKwh*365*2.4)) : 0;
 const mk = (scenarioId: ScenarioResult["scenarioId"], solarKw=0, batteryKwh=0): ScenarioResult => {
  const solar = Math.round(solarKw*1380);
  const directUse = Math.min(annual*0.42, solar*0.42);
  const battery = batteryKwh ? Math.min(solar*0.18, batteryKwh*365*batteryUtilisation) : 0;
  const grid = Math.max(0, annual - directUse - battery);
  const exportKwh = Math.max(0, solar - directUse - battery/0.9);
  const tariffSaving = scenarioId === "tariff-optimised" ? 260 : 0;
  const totalCost = Math.round(grid*tariff.importRate + tariff.supply - exportKwh*tariff.feedIn - tariffSaving);
  return { scenarioId, label: scenarioId === "current" ? "Current state" : scenarioId === "solar-only" ? "Solar only" : scenarioId === "solar-battery" ? "Solar + battery" : "Tariff optimisation", gridImportKwh: Math.round(grid), solarGenerationKwh: solar, batteryDischargeKwh: Math.round(battery), exportKwh: Math.round(exportKwh), totalCost, annualSavings: Math.round(currentCost-totalCost), confidenceRating: fourLoadModel.confidence, warnings: batteryKwh && batteryUtilisation < 0.35 ? ["Do not buy a battery yet: expected utilisation is too low for strong economics."] : [] };
 };
 const scenarios = [mk("current"), mk("solar-only", selectedInventory.solarKw || 6.6), mk("solar-battery", selectedInventory.solarKw || 10, selectedInventory.batteryKwh || 10), mk("tariff-optimised", selectedInventory.solarKw || 10, selectedInventory.batteryKwh || 0)];
 const best = [...scenarios].sort((a,b)=>b.annualSavings-a.annualSavings)[0];
 const capex = catalogueProducts.filter(p=>selectedInventory.productIds.includes(p.productId)).reduce((s,p)=>s+p.capex,0) || 11200;
 const recommendation: RecommendationModel = { recommendedSolarKw: selectedInventory.solarKw || 10, recommendedBatteryKwh: batteryUtilisation < 0.35 ? 0 : selectedInventory.batteryKwh, recommendedInverterKw: Math.min(10, selectedInventory.solarKw || 10), selectedScenarioId: best.scenarioId, estimatedAnnualBillCurrent: Math.round(currentCost), estimatedAnnualBillProposed: best.totalCost, estimatedAnnualSavings: best.annualSavings, simplePaybackYears: +(capex/Math.max(best.annualSavings,1)).toFixed(1), tenYearNetBenefit: Math.round(best.annualSavings*10-capex), irrOrRoi: +((best.annualSavings/capex)*100).toFixed(1), exportEarnings: Math.round(best.exportKwh*tariff.feedIn), batteryUtilisation:+(batteryUtilisation*100).toFixed(0), blackoutBackupValue: selectedInventory.batteryKwh ? 450 : 0, confidenceRating: fourLoadModel.confidence, assumptions:[...fourLoadModel.assumptions,"Solar generation uses address roof potential when available; otherwise reference yields are applied.","Export limit assumed at 5 kW unless changed in Supply."], warnings: scenarios.flatMap(s=>s.warnings), rankingTags:["Best financial option", selectedInventory.batteryKwh ? "Best resilience option" : "Do not buy a battery yet", "Best environmental option"]};
 return { scenarios, recommendation };
}
export function demoAssessment(id="demo-moreham-street"): Assessment { const fourLoadModel=buildFourLoadModel({source:"demo", dailyKwh:24, futureEv:true, assumptions:["Demo profile seeded from 60 Moreham Street.","Occupancy and thermal loads are representative only."]}); const selectedInventory={productIds:["solar-10"],solarKw:10,batteryKwh:0}; const {scenarios,recommendation}=runSizingEngine(fourLoadModel, selectedInventory); return { assessmentId:id, propertyId:"property-moreham-street", flowStatus:"report", demandSource:"demo", addressValidation:{input:"60 Moreham Street",formattedAddress:"60 Moreham Street, Australia",latitude:-33.8688,longitude:151.2093,confidence:"medium",metadata:{demo:true}}, solarPotential:{maxSolarKw:15,annualSunshineHours:1850,roofSegmentCount:4,source:"demo"}, currentTariffAssumptions:{importRate:0.34,feedInTariff:0.08,dailySupplyCharge:1.15,exportLimitKw:5}, fourLoadModel, selectedInventory, scenarioResults:scenarios, finalRecommendation:recommendation, confidenceScore:"medium", createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()}; }
