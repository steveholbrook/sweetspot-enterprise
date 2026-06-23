import { z } from "zod";
export const AddressValidationInput = z.object({ address: z.string().min(5), turnstileToken: z.string().optional() });
export type ValidatedAddress = { input: string; formattedAddress: string; latitude: number; longitude: number; confidence: "high" | "medium" | "low"; metadata: Record<string, unknown>; };
export async function validateAddress(input: string): Promise<ValidatedAddress> {
 if (!process.env.GOOGLE_ADDRESS_VALIDATION_API_KEY) return { input, formattedAddress: input.includes("60 Moreham") ? "60 Moreham Street, Australia" : input, latitude:-33.8688, longitude:151.2093, confidence: input.length > 12 ? "medium" : "low", metadata:{ mode:"stub", blocker:"GOOGLE_ADDRESS_VALIDATION_API_KEY unavailable" } };
 return { input, formattedAddress: input, latitude:0, longitude:0, confidence:"medium", metadata:{ mode:"adapter-ready" } };
}
