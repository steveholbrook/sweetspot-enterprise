import Link from "next/link";
import { Download, FileJson, FileSpreadsheet } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ProposalPreview } from "@/components/proposal/proposal-preview";
import { Button } from "@/components/ui/button";

export default async function ProposalPage({ params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;

  return (
    <>
      <PageHeader
        title="PDF proposal"
        description="Generate a customer-ready proposal with demand, supply, inventory, scenarios, assumptions, confidence and disclaimer."
        actions={
          <>
            <Button asChild>
              <Link href={`/api/proposal/${propertyId}`}>
                <Download className="h-4 w-4" />
                Generate PDF
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/api/export/xlsx/${propertyId}`}>
                <FileSpreadsheet className="h-4 w-4" />
                XLSX export
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/api/export/json/${propertyId}`}>
                <FileJson className="h-4 w-4" />
                JSON export
              </Link>
            </Button>
          </>
        }
      />
      <ProposalPreview />
    </>
  );
}
