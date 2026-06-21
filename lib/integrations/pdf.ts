import { z } from "zod";

export const pdfRequestSchema = z.object({
  propertyId: z.string(),
  includeAssumptions: z.boolean().default(true),
  includeDisclaimer: z.boolean().default(true)
});

export type PdfRequest = z.infer<typeof pdfRequestSchema>;

export function validatePdfRequest(input: unknown): PdfRequest {
  return pdfRequestSchema.parse(input);
}
