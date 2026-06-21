import { type NextRequest, NextResponse } from "next/server";
import { strToU8, zipSync } from "fflate";
import { createProposalModel } from "@/lib/pdf/proposal";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  const proposal = createProposalModel(propertyId);
  const monthlyRows = proposal.supply.months.map((month) => ({
    month: month.month,
    demand_kwh: month.demandKwh,
    solar_generation_kwh: month.solarGeneration.value,
    battery_contribution_kwh: month.batteryDischargeToHousehold.value,
    grid_import_kwh: month.gridImport.value,
    grid_export_kwh: month.gridExport.value,
    self_sufficiency_percent: month.selfSufficiencyPercent.value
  }));

  const workbook = createXlsxWorkbook([
    { name: "Monthly forecast", rows: monthlyRows },
    { name: "Scenarios", rows: proposal.scenarios },
    { name: "Inventory", rows: proposal.inventory }
  ]);

  return new NextResponse(workbook, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="sweetspot-${propertyId}.xlsx"`
    }
  });
}

function createXlsxWorkbook(sheets: Array<{ name: string; rows: Array<Record<string, unknown>> }>) {
  const sheetEntries = sheets.map((sheet, index) => ({
    ...sheet,
    id: index + 1,
    fileName: `sheet${index + 1}.xml`
  }));

  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(contentTypesXml(sheetEntries.length)),
    "_rels/.rels": strToU8(rootRelsXml()),
    "xl/workbook.xml": strToU8(workbookXml(sheetEntries)),
    "xl/_rels/workbook.xml.rels": strToU8(workbookRelsXml(sheetEntries.length))
  };

  for (const sheet of sheetEntries) {
    files[`xl/worksheets/${sheet.fileName}`] = strToU8(worksheetXml(sheet.rows));
  }

  return zipSync(files, { level: 6 });
}

function contentTypesXml(sheetCount: number) {
  const worksheets = Array.from({ length: sheetCount }, (_, index) => {
    const sheetId = index + 1;
    return `<Override PartName="/xl/worksheets/sheet${sheetId}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${worksheets}
</Types>`;
}

function rootRelsXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
}

function workbookXml(sheets: Array<{ id: number; name: string }>) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheets.map((sheet) => `<sheet name="${escapeXml(sheet.name)}" sheetId="${sheet.id}" r:id="rId${sheet.id}"/>`).join("")}
  </sheets>
</workbook>`;
}

function workbookRelsXml(sheetCount: number) {
  const rels = Array.from({ length: sheetCount }, (_, index) => {
    const sheetId = index + 1;
    return `<Relationship Id="rId${sheetId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${sheetId}.xml"/>`;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${rels}
</Relationships>`;
}

function worksheetXml(rows: Array<Record<string, unknown>>) {
  const headers = Object.keys(rows[0] ?? { empty: "" });
  const allRows = [Object.fromEntries(headers.map((header) => [header, header])), ...rows];
  const rowXml = allRows
    .map((row, rowIndex) => {
      const cells = headers
        .map((header, columnIndex) => cellXml(columnIndex, rowIndex, row[header]))
        .join("");
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

function cellXml(columnIndex: number, rowIndex: number, value: unknown) {
  const ref = `${columnName(columnIndex)}${rowIndex + 1}`;
  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${ref}"><v>${value}</v></c>`;
  }

  return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(String(value ?? ""))}</t></is></c>`;
}

function columnName(index: number) {
  let name = "";
  let value = index + 1;
  while (value > 0) {
    const modulo = (value - 1) % 26;
    name = String.fromCharCode(65 + modulo) + name;
    value = Math.floor((value - modulo) / 26);
  }
  return name;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
