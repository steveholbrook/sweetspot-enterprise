"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { ScenarioResult, SupplyForecast } from "@/lib/energy-engine/types";

const chartHeight = 310;

export function DemandSupplyChart({ data }: { data: SupplyForecast }) {
  const chartData = data.months.map((month) => ({
    month: month.month,
    Demand: Math.round(month.demandKwh),
    Solar: Math.round(month.solarGeneration.value),
    Battery: Math.round(month.batteryDischargeToHousehold.value),
    Grid: Math.round(month.gridImport.value)
  }));

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <ComposedChart data={chartData}>
        <CartesianGrid className="chart-grid" vertical={false} />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Solar" stackId="supply" fill="#f6c445" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Battery" stackId="supply" fill="#2fb36d" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Grid" stackId="supply" fill="#2f80ed" radius={[4, 4, 0, 0]} />
        <Line type="monotone" dataKey="Demand" stroke="#0f172a" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function GridRelianceAreaChart({ data }: { data: SupplyForecast }) {
  const chartData = data.months.map((month) => ({
    month: month.month,
    "Grid reliance": Math.round(month.gridReliancePercent.value),
    "Self-sufficiency": Math.round(month.selfSufficiencyPercent.value)
  }));

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <AreaChart data={chartData}>
        <CartesianGrid className="chart-grid" vertical={false} />
        <XAxis dataKey="month" />
        <YAxis unit="%" />
        <Tooltip />
        <Legend />
        <Area type="monotone" dataKey="Self-sufficiency" fill="#2fb36d" fillOpacity={0.2} stroke="#2fb36d" />
        <Area type="monotone" dataKey="Grid reliance" fill="#2f80ed" fillOpacity={0.18} stroke="#2f80ed" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BatterySocChart() {
  const data = [
    { hour: "00:00", soc: 48, price: 18 },
    { hour: "03:00", soc: 76, price: 7 },
    { hour: "06:00", soc: 70, price: 24 },
    { hour: "09:00", soc: 68, price: 21 },
    { hour: "12:00", soc: 92, price: 12 },
    { hour: "15:00", soc: 96, price: 9 },
    { hour: "18:00", soc: 62, price: 52 },
    { hour: "21:00", soc: 38, price: 44 }
  ];

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <LineChart data={data}>
        <CartesianGrid className="chart-grid" vertical={false} />
        <XAxis dataKey="hour" />
        <YAxis yAxisId="left" unit="%" />
        <YAxis yAxisId="right" orientation="right" unit="c" />
        <Tooltip />
        <Legend />
        <Line yAxisId="left" type="monotone" dataKey="soc" name="Battery state of charge" stroke="#2fb36d" strokeWidth={3} />
        <Line yAxisId="right" type="monotone" dataKey="price" name="Electricity price" stroke="#7c3aed" strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ScenarioComparisonChart({ scenarios }: { scenarios: ScenarioResult[] }) {
  const data = scenarios.map((scenario) => ({
    name: scenario.name.replace(" ", "\n"),
    "Annual bill": Math.round(scenario.annualBill),
    "Annual savings": Math.round(scenario.annualSavings)
  }));

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart data={data}>
        <CartesianGrid className="chart-grid" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Annual bill" fill="#2f80ed" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Annual savings" fill="#7c3aed" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function WaterfallApproxChart({ scenarios }: { scenarios: ScenarioResult[] }) {
  const best = scenarios[0];
  const data = [
    { name: "Baseline", value: 6800, fill: "#94a3b8" },
    { name: "Solar", value: -2200, fill: "#f6c445" },
    { name: "Battery", value: -980, fill: "#2fb36d" },
    { name: "Efficiency", value: -720, fill: "#7c3aed" },
    { name: "Final", value: best ? best.annualBill : 2900, fill: "#2f80ed" }
  ];

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart data={data}>
        <CartesianGrid className="chart-grid" vertical={false} />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
