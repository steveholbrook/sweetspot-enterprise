import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KpiCard } from "@/components/dashboard/kpi-card";

describe("dashboard UI", () => {
  it("renders KPI cards", () => {
    render(<KpiCard title="Annual demand" value="12,000 kWh" detail="High confidence" />);

    expect(screen.getByText("Annual demand")).toBeInTheDocument();
    expect(screen.getByText("12,000 kWh")).toBeInTheDocument();
  });
});
