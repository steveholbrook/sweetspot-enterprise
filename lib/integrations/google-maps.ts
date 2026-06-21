import { z } from "zod";
import { fetchJsonWithRetry } from "./client";

export const geocodeResultSchema = z.object({
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  suburb: z.string().optional(),
  state: z.string().optional(),
  postcode: z.string().optional(),
  country: z.string().optional()
});

export type GeocodeResult = z.infer<typeof geocodeResultSchema>;

const fallback: GeocodeResult = {
  address: "18 Sweet Spot Avenue, Marrickville NSW 2204, Australia",
  latitude: -33.9103,
  longitude: 151.1555,
  suburb: "Marrickville",
  state: "NSW",
  postcode: "2204",
  country: "Australia"
};

export async function lookupAddress(address: string) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    return {
      data: fallback,
      source: "fallback" as const,
      unavailableMessage: "GOOGLE_MAPS_API_KEY is not configured."
    };
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${key}`;
  const googleSchema = z.object({
    results: z.array(
      z.object({
        formatted_address: z.string(),
        geometry: z.object({
          location: z.object({
            lat: z.number(),
            lng: z.number()
          })
        })
      })
    )
  });

  const result = await fetchJsonWithRetry({
    url,
    schema: googleSchema,
    fallback: { results: [] },
    unavailableMessage: "Google Maps geocoding is unavailable."
  });

  const first = result.data.results[0];
  if (!first) {
    return {
      data: fallback,
      source: "fallback" as const,
      unavailableMessage: "Google Maps returned no address match."
    };
  }

  return {
    data: {
      address: first.formatted_address,
      latitude: first.geometry.location.lat,
      longitude: first.geometry.location.lng
    },
    source: result.source,
    unavailableMessage: result.unavailableMessage
  };
}
