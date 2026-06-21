import { type NextRequest, NextResponse } from "next/server";
import { generateProposalPdfBuffer } from "@/lib/pdf/proposal";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  const buffer = await generateProposalPdfBuffer(propertyId);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="sweetspot-${propertyId}-proposal.pdf"`
    }
  });
}
