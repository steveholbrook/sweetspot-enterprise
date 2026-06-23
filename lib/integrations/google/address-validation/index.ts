export interface ValidatedAddress { formattedAddress: string; latitude: number; longitude: number; confidence: "high" | "medium" | "low"; metadata: Record<string, unknown>; }
export async function validateAddress(address: string): Promise<ValidatedAddress> {
  const key = process.env.GOOGLE_ADDRESS_VALIDATION_API_KEY;
  if (!key) return { formattedAddress: address || "60 Moreham Street", latitude: -33.8688, longitude: 151.2093, confidence: address ? "medium" : "low", metadata: { demo: true, blocker: "GOOGLE_ADDRESS_VALIDATION_API_KEY not configured" } };
  const response = await fetch(`https://addressvalidation.googleapis.com/v1:validateAddress?key=${key}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ address: { addressLines: [address], regionCode: "AU" } }) });
  const data = await response.json();
  const verdict = data.result?.verdict;
  return { formattedAddress: data.result?.address?.formattedAddress ?? address, latitude: data.result?.geocode?.location?.latitude ?? 0, longitude: data.result?.geocode?.location?.longitude ?? 0, confidence: verdict?.hasUnconfirmedComponents ? "low" : "high", metadata: data.result ?? data };
}
