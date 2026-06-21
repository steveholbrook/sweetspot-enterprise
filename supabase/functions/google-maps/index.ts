import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { address } = await req.json();
    if (!address || typeof address !== "string") {
      return jsonResponse({ error: "address is required" }, 400);
    }

    const apiKey = Deno.env.get("GOOGLE_MAPS_API_KEY");
    if (!apiKey) {
      return jsonResponse({
        source: "fallback",
        data: {
          address: "18 Sweet Spot Avenue, Marrickville NSW 2204, Australia",
          latitude: -33.9103,
          longitude: 151.1555
        },
        unavailableMessage: "GOOGLE_MAPS_API_KEY is not configured."
      });
    }

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    );
    if (!response.ok) {
      return jsonResponse({ error: `Google Maps returned ${response.status}` }, 502);
    }

    const payload = await response.json();
    const first = payload.results?.[0];
    if (!first) {
      return jsonResponse({ error: "No matching address found." }, 404);
    }

    return jsonResponse({
      source: "live",
      data: {
        address: first.formatted_address,
        latitude: first.geometry.location.lat,
        longitude: first.geometry.location.lng
      }
    });
  } catch (error) {
    return jsonResponse({ error: String(error) }, 500);
  }
});
