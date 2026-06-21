import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { tariffPlan } from "@/lib/demo-data";
import { currency } from "@/lib/utils";

export default function AdminTariffsPage() {
  return (
    <>
      <PageHeader title="Tariffs" description="Manage retailer tariff defaults, demand tariffs, feed-in tariffs and wholesale exposure settings." actions={<Button>New tariff</Button>} />
      <Card>
        <CardContent className="p-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Retailer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Peak</TableHead>
                <TableHead>Shoulder</TableHead>
                <TableHead>Off-peak</TableHead>
                <TableHead>Daily supply</TableHead>
                <TableHead>Feed-in</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">{tariffPlan.retailer}</TableCell>
                <TableCell>{tariffPlan.tariffType}</TableCell>
                <TableCell>{currency(tariffPlan.peakRate)}/kWh</TableCell>
                <TableCell>{currency(tariffPlan.shoulderRate)}/kWh</TableCell>
                <TableCell>{currency(tariffPlan.offPeakRate)}/kWh</TableCell>
                <TableCell>{currency(tariffPlan.dailySupplyCharge)}/day</TableCell>
                <TableCell>{currency(tariffPlan.feedInTariff)}/kWh</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
