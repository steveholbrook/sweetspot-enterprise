import { NextResponse } from "next/server";
import { z } from "zod";
import { lookupAddress } from "@/lib/integrations/google-maps";

const bodySchema = z.object({
  address: z.string().min(3)
});

export async function POST(request: Request) {
  const body = bodySchema.parse(await request.json());
  const result = await lookupAddress(body.address);
  return NextResponse.json(result);
}
