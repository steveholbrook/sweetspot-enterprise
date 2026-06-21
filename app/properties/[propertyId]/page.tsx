import { PropertyOverview } from "@/components/properties/property-overview";

export default async function PropertyOverviewPage({ params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  return <PropertyOverview propertyId={propertyId} />;
}
