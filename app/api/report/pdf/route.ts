import { createProposalPdf } from "@/lib/reporting/pdf";
export async function GET() { const bytes = await createProposalPdf(); return new Response(Buffer.from(bytes), { headers: { "content-type": "application/pdf", "content-disposition": "attachment; filename=sweet-spot-proposal.pdf" } }); }
