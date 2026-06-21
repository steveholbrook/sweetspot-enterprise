import { PropertyAddressDetails } from "@/components/properties/property-address-details";

export default async function AddressPage({ params }: { params: Promise<{ propertyId: string }> }) {
  const { propertyId } = await params;
  return <PropertyAddressDetails propertyId={propertyId} />;
}
