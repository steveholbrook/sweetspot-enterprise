import { z } from "zod";
import { fetchJsonWithRetry } from "./client";

export const amberPriceSchema = z.object({
  currentPriceCentsPerKwh: z.number(),
  forecastLowPriceCentsPerKwh: z.number(),
  forecastPeakPriceCentsPerKwh: z.number(),
  negativeFeedInWindow: z.boolean()
});

export type AmberPrice = z.infer<typeof amberPriceSchema>;

const fallback: AmberPrice = {
  currentPriceCentsPerKwh: 32,
  forecastLowPriceCentsPerKwh: 6,
  forecastPeakPriceCentsPerKwh: 58,
  negativeFeedInWindow: false
};

export async function getAmberPrices(nmiOrSiteId: string) {
  const baseUrl = process.env.AMBER_API_BASE_URL;
  if (!baseUrl) {
    return {
      data: fallback,
      source: "fallback" as const,
      unavailableMessage: "AMBER_API_BASE_URL is not configured."
    };
  }

  return fetchJsonWithRetry({
    url: `${baseUrl}/sites/${encodeURIComponent(nmiOrSiteId)}/prices/current`,
    schema: amberPriceSchema,
    fallback,
    unavailableMessage: "Amber price integration is unavailable."
  });
}
