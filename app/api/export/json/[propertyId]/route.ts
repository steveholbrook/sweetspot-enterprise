import { type NextRequest, NextResponse } from "next/server";
import { createProposalModel } from "@/lib/pdf/proposal";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  return NextResponse.json(createProposalModel(propertyId), {
    headers: {
      "Content-Disposition": `attachment; filename="sweetspot-${propertyId}.json"`
    }
  });
}
