import { NextResponse } from "next/server";
import { z } from "zod";
import { getSolarSuitability } from "@/lib/integrations/google-solar";

const bodySchema = z.object({
  latitude: z.number(),
  longitude: z.number()
});

export async function POST(request: Request) {
  const body = bodySchema.parse(await request.json());
  const result = await getSolarSuitability(body);
  return NextResponse.json(result);
}
