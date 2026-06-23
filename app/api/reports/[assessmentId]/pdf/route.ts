import { demoAssessment } from "@/lib/sizing-engine/core";
import { generateAssessmentPdf } from "@/lib/reporting/pdf";
export async function GET(_: Request, { params }: { params: Promise<{ assessmentId: string }> }) { const { assessmentId } = await params; const bytes = await generateAssessmentPdf(demoAssessment(assessmentId)); return new Response(bytes as BodyInit, { headers: { "content-type":"application/pdf", "content-disposition": `attachment; filename="sweet-spot-${assessmentId}.pdf"` } }); }
