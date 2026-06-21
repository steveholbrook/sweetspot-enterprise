import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

export function createProposalModel(propertyId = "demo-property") {
  const model = buildDemoModel();
  const recommended = model.scenarios[0];

  return {
    propertyId,
    generatedAt: new Date().toISOString(),
    property: model.property,
    demand: model.demand,
    supply: model.supply,
    bill: model.bill,
    inventory: model.inventory,
    scenarios: model.scenarios,
    recommended,
    disclaimer:
      "This proposal is an estimate based on available property, tariff, weather and usage assumptions. Final system design, network approval, site inspection and retailer billing terms may change actual outcomes."
  };
}

export async function generateProposalPdfBuffer(propertyId = "demo-property") {
  const proposal = createProposalModel(propertyId);
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const pageSize: [number, number] = [595.28, 841.89];
  let page = doc.addPage(pageSize);
  let y = 792;

  function addPageIfNeeded(lines = 1) {
    if (y - lines * 14 < 54) {
      page = doc.addPage(pageSize);
      y = 792;
    }
  }

  function text(value: string, size = 10, isBold = false, color = rgb(0.2, 0.26, 0.33)) {
    const wrapped = wrapText(value, size >= 14 ? 72 : 96);
    for (const line of wrapped) {
      addPageIfNeeded();
      page.drawText(line, {
        x: 48,
        y,
        size,
        font: isBold ? bold : regular,
        color
      });
      y -= size + 5;
    }
  }

  function section(title: string) {
    y -= 8;
    addPageIfNeeded(2);
    text(title, 15, true, rgb(0.06, 0.09, 0.16));
    y -= 2;
  }

  text("Sweet Spot Energy Proposal", 22, true, rgb(0.06, 0.09, 0.16));
  text(`Generated ${proposal.generatedAt}`, 10);

  section("Property summary");
  text(`${proposal.property.address}, ${proposal.property.suburb}, ${proposal.property.state} ${proposal.property.postcode}`);
  text(`Property type: ${proposal.property.propertyType}`);
  text(`Floor area: ${number(proposal.property.floorAreaM2)} m2`);
  text(`Solar suitability: ${proposal.property.solarSuitabilityScore}/100`);

  section("Recommended scenario");
  text(`Scenario: ${proposal.recommended.name}`);
  text(`Capital cost: ${currency(proposal.recommended.capitalCost)}`);
  text(`Annual bill: ${currency(proposal.recommended.annualBill)}`);
  text(`Annual savings: ${currency(proposal.recommended.annualSavings)}`);
  text(`Payback: ${number(proposal.recommended.paybackYears, 1)} years`);
  text(`ROI: ${percent(proposal.recommended.roiPercent)}`);
  text(`CO2 reduction: ${number(proposal.recommended.co2ReductionKg / 1000, 1)} t CO2-e`);

  section("12-month forecast");
  proposal.supply.months.forEach((month) => {
    text(
      `${month.month}: demand ${number(month.demandKwh)} kWh, solar ${number(month.solarGeneration.value)} kWh, battery ${number(month.batteryDischargeToHousehold.value)} kWh, grid import ${number(month.gridImport.value)} kWh`,
      9
    );
  });

  section("Scenario comparison");
  proposal.scenarios.forEach((scenario, index) => {
    text(
      `${index + 1}. ${scenario.name}: bill ${currency(scenario.annualBill)}, savings ${currency(scenario.annualSavings)}, self-sufficiency ${percent(scenario.selfSufficiencyPercent)}`,
      9
    );
  });

  section("Assumptions and disclaimer");
  text(`Demand formula: ${proposal.demand.months[0].demand.formula}`, 9);
  text(`Solar formula: ${proposal.supply.months[0].solarGeneration.formula}`, 9);
  text(proposal.disclaimer, 9);

  return Buffer.from(await doc.save());
}

function wrapText(value: string, maxChars: number) {
  const words = value.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) lines.push(current);
  return lines;
}
