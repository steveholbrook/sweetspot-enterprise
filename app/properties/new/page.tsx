import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddressValidationForm } from "@/components/forms/address-validation-form";

export default function NewPropertyPage() {
  return (
    <AppShell>
      <PageHeader title="Create property" description="Start with an address, then confirm household and major-load assumptions." />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Address setup</CardTitle>
          </CardHeader>
          <CardContent>
            <AddressValidationForm />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
