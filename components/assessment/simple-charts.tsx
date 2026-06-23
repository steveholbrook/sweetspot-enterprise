import type { FourLoadModel, ScenarioResult } from "@/lib/sizing-engine/types";

export function FourLoadChart({ load }: { load: FourLoadModel }) {
  const rows = [
    ["Daytime flexible", load.daytimeFlexibleKwhPerDay],
    ["Evening fixed", load.eveningFixedKwhPerDay],
    ["Hot water / heating / cooling", load.hotWaterHeatingCoolingKwhPerDay],
    ["Future EV", load.futureEvKwhPerDay]
  ] as const;
  const total = rows.reduce((sum, [, value]) => sum + value, 0);
  return <div className="space-y-3">{rows.map(([label, value]) => <div key={label}><div className="mb-1 flex justify-between text-sm"><span>{label}</span><b>{value} kWh/day</b></div><div className="h-3 rounded-full bg-slate-200"><div className="h-3 rounded-full bg-emerald-500" style={{ width: `${(value / total) * 100}%` }} /></div></div>)}</div>;
}

export function EnergyFlowChart({ results }: { results: ScenarioResult[] }) {
  return <div className="grid gap-3 md:grid-cols-2">{results.map((result) => <article className="rounded-2xl border bg-white p-4" key={result.scenarioId}><h3 className="font-semibold">{result.label}</h3><dl className="mt-3 grid grid-cols-2 gap-2 text-sm"><dt>Grid import</dt><dd>{Math.round(result.gridImportKwh).toLocaleString("en-GB")} kWh</dd><dt>Solar generation</dt><dd>{Math.round(result.solarGenerationKwh).toLocaleString("en-GB")} kWh</dd><dt>Battery discharge</dt><dd>{Math.round(result.batteryDischargeKwh).toLocaleString("en-GB")} kWh</dd><dt>Export</dt><dd>{Math.round(result.exportKwh).toLocaleString("en-GB")} kWh</dd><dt>Total cost</dt><dd>£{Math.round(result.totalCost).toLocaleString("en-GB")}</dd></dl></article>)}</div>;
}
