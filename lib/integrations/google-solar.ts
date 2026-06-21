import { z } from "zod";
import { fetchJsonWithRetry } from "./client";

export const solarSuitabilitySchema = z.object({
  solarSuitabilityScore: z.number(),
  maxSolarCapacityKw: z.number(),
  roofAreaM2: z.number(),
  annualSunshineKwh: z.number(),
  confidenceScore: z.number()
});

export type SolarSuitability = z.infer<typeof solarSuitabilitySchema>;

const fallback: SolarSuitability = {
  solarSuitabilityScore: 86,
  maxSolarCapacityKw: 22.4,
  roofAreaM2: 142,
  annualSunshineKwh: 29650,
  confidenceScore: 72
};

export async function getSolarSuitability(input: { latitude: number; longitude: number }) {
  const key = process.env.GOOGLE_SOLAR_API_KEY;
  if (!key) {
    return {
      data: fallback,
      source: "fallback" as const,
      unavailableMessage: "GOOGLE_SOLAR_API_KEY is not configured."
    };
  }

  const url = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${input.latitude}&location.longitude=${input.longitude}&key=${key}`;
  const googleSchema = z.object({
    solarPotential: z.object({
      maxArrayAreaMeters2: z.number().optional(),
      maxArrayPanelsCount: z.number().optional(),
      maxSunshineHoursPerYear: z.number().optional()
    })
  });

  const result = await fetchJsonWithRetry({
    url,
    schema: googleSchema,
    fallback: { solarPotential: {} },
    unavailableMessage: "Google Solar API is unavailable."
  });

  const potential = result.data.solarPotential;
  const maxSolarCapacityKw = ((potential.maxArrayPanelsCount ?? 54) * 415) / 1000;
  return {
    data: {
      solarSuitabilityScore: Math.min(96, Math.round((potential.maxSunshineHoursPerYear ?? 1900) / 22)),
      maxSolarCapacityKw: Number(maxSolarCapacityKw.toFixed(1)),
      roofAreaM2: potential.maxArrayAreaMeters2 ?? fallback.roofAreaM2,
      annualSunshineKwh: (potential.maxSunshineHoursPerYear ?? 1900) * maxSolarCapacityKw,
      confidenceScore: result.source === "live" ? 84 : fallback.confidenceScore
    },
    source: result.source,
    unavailableMessage: result.unavailableMessage
  };
}
