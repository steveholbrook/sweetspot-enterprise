import { describe, expect, it } from "vitest";
import { createProposalModel, generateProposalPdfBuffer } from "@/lib/pdf/proposal";

describe("proposal generation", () => {
  it("creates a proposal model with scenarios, assumptions and disclaimer", () => {
    const proposal = createProposalModel("demo-property");

    expect(proposal.property.address).toContain("Sweet Spot");
    expect(proposal.scenarios.length).toBeGreaterThanOrEqual(8);
    expect(proposal.recommended.annualSavings).toBeGreaterThan(0);
    expect(proposal.disclaimer).toContain("estimate");
  });

  it("generates a non-empty PDF buffer", async () => {
    const buffer = await generateProposalPdfBuffer("demo-property");

    expect(buffer.byteLength).toBeGreaterThan(1000);
    expect(buffer.subarray(0, 4).toString()).toBe("%PDF");
  });
});
