import { BeforeAfterToggle } from "@/components/dashboard/before-after-toggle";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { buildDemoModel } from "@/lib/demo-data";
import { currency, number, percent } from "@/lib/utils";

export default function InventoryPage() {
  const model = buildDemoModel();

  return (
    <>
      <PageHeader
        title="Energy inventory"
        description="Current and proposed assets immediately feed demand, supply, bill, savings, ROI, payback and CO2 calculations."
        actions={<Button>Add inventory item</Button>}
      />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Before and after comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <BeforeAfterToggle items={model.inventory} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Inventory items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Capital cost</TableHead>
                  <TableHead>Saving</TableHead>
                  <TableHead>Payback</TableHead>
                  <TableHead>CO2</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {model.inventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.itemName}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <Badge variant={item.status === "Existing" ? "battery" : "savings"}>{item.status}</Badge>
                    </TableCell>
                    <TableCell>{currency(item.capitalCost)}</TableCell>
                    <TableCell>{currency(item.estimatedAnnualSaving)}</TableCell>
                    <TableCell>{item.paybackYears ? `${number(item.paybackYears, 1)} yrs` : "n/a"}</TableCell>
                    <TableCell>{number(item.co2ReductionKg / 1000, 1)} t</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="mt-4 text-sm text-muted-foreground">
              Proposed inventory ROI range: {percent(Math.max(...model.inventory.map((item) => item.roiPercent)))} best case.
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
