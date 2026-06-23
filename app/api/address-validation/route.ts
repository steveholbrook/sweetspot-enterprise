import { NextResponse } from "next/server";
import { z } from "zod";
import { validateAddress } from "@/lib/integrations/google/address-validation";
import { verifyTurnstileToken } from "@/lib/security/turnstile/verify";
const Body = z.object({ address: z.string().min(3), turnstileToken: z.string().min(1) });
export async function POST(request: Request) { const parsed = Body.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid address request" }, { status: 400 }); const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken); if (!turnstile.success) return NextResponse.json({ error: "Turnstile validation failed" }, { status: 403 }); const result = await validateAddress(parsed.data.address); return NextResponse.json({ propertyId: crypto.randomUUID(), addressValidation: result }); }
