import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { latitude, longitude } = await req.json();
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return jsonResponse({ error: "latitude and longitude are required" }, 400);
    }

    const apiKey = Deno.env.get("GOOGLE_SOLAR_API_KEY");
    if (!apiKey) {
      return jsonResponse({
        source: "fallback",
        data: {
          solarSuitabilityScore: 86,
          maxSolarCapacityKw: 22.4,
          roofAreaM2: 142,
          annualSunshineKwh: 29650,
          confidenceScore: 72
        },
        unavailableMessage: "GOOGLE_SOLAR_API_KEY is not configured."
      });
    }

    const url = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${latitude}&location.longitude=${longitude}&key=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      return jsonResponse({ error: `Google Solar returned ${response.status}` }, 502);
    }

    const payload = await response.json();
    const potential = payload.solarPotential ?? {};
    const panelCount = potential.maxArrayPanelsCount ?? 54;
    const maxSolarCapacityKw = Number(((panelCount * 415) / 1000).toFixed(1));

    return jsonResponse({
      source: "live",
      data: {
        solarSuitabilityScore: Math.min(96, Math.round((potential.maxSunshineHoursPerYear ?? 1900) / 22)),
        maxSolarCapacityKw,
        roofAreaM2: potential.maxArrayAreaMeters2 ?? 142,
        annualSunshineKwh: (potential.maxSunshineHoursPerYear ?? 1900) * maxSolarCapacityKw,
        confidenceScore: 84
      }
    });
  } catch (error) {
    return jsonResponse({ error: String(error) }, 500);
  }
});
