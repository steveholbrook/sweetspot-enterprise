import { z } from "zod";
import { fetchJsonWithRetry } from "./client";

export const weatherProfileSchema = z.object({
  peakSunHours: z.array(z.number()).length(12),
  cloudCover: z.array(z.number()).length(12),
  averageTemperature: z.array(z.number()).length(12),
  solarIrradiance: z.array(z.number()).length(12)
});

export type WeatherProfile = z.infer<typeof weatherProfileSchema>;

export const fallbackWeatherProfile: WeatherProfile = {
  peakSunHours: [6.2, 5.8, 5.1, 4.1, 3.4, 3.1, 3.3, 4.1, 4.8, 5.4, 5.8, 6.3],
  cloudCover: [36, 38, 41, 45, 49, 52, 50, 47, 43, 40, 38, 35],
  averageTemperature: [24, 24, 22, 19, 16, 14, 13, 15, 18, 20, 22, 24],
  solarIrradiance: [6.9, 6.4, 5.6, 4.5, 3.8, 3.4, 3.7, 4.5, 5.2, 6.0, 6.5, 7.0]
};

export async function getWeatherProfile(input: { latitude: number; longitude: number }) {
  const key = process.env.WEATHER_API_KEY;
  if (!key) {
    return {
      data: fallbackWeatherProfile,
      source: "fallback" as const,
      unavailableMessage: "WEATHER_API_KEY is not configured."
    };
  }

  return fetchJsonWithRetry({
    url: `https://api.weather.example/profile?lat=${input.latitude}&lng=${input.longitude}`,
    schema: weatherProfileSchema,
    fallback: fallbackWeatherProfile,
    unavailableMessage: "Weather profile provider is unavailable."
  });
}
