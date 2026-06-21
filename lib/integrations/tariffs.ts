import { z } from "zod";
import type { TariffPlan } from "@/lib/types";
import { tariffPlan } from "@/lib/demo-data";
import { fetchJsonWithRetry } from "./client";

export const tariffPlanSchema = z.object({
  retailer: z.string(),
  tariffType: z.enum(["flat", "time_of_use", "demand", "wholesale"]),
  peakRate: z.number(),
  shoulderRate: z.number(),
  offPeakRate: z.number(),
  dailySupplyCharge: z.number(),
  feedInTariff: z.number(),
  demandTariff: z.number(),
  wholesaleExposure: z.boolean()
});

export async function getTariffPlan(postcode: string) {
  const endpoint = process.env.TARIFF_API_URL;
  if (!endpoint) {
    return {
      data: tariffPlan,
      source: "fallback" as const,
      unavailableMessage: "TARIFF_API_URL is not configured."
    };
  }

  return fetchJsonWithRetry<TariffPlan>({
    url: `${endpoint}?postcode=${encodeURIComponent(postcode)}`,
    schema: tariffPlanSchema,
    fallback: tariffPlan,
    unavailableMessage: "Tariff service is unavailable."
  });
}
