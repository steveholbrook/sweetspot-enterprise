import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const assumptions = [
  ["Solar performance ratio", "Solar", "0.82", "ratio", "2026-06-20", "v1"],
  ["Battery round-trip efficiency", "Battery", "90", "%", "2026-06-20", "v1"],
  ["CO2 emissions factor", "Carbon", "0.66", "kg/kWh", "2026-06-20", "v1"],
  ["Spa winter seasonal factor", "Major loads", "1.40", "ratio", "2026-06-20", "v1"],
  ["Default feed-in tariff", "Tariffs", "0.07", "AUD/kWh", "2026-06-20", "v1"]
];

export default function AdminAssumptionsPage() {
  return (
    <>
      <PageHeader title="Assumption management" description="Every assumption is versioned, effective-dated and editable by authorised users." actions={<Button>New assumption</Button>} />
      <Card>
        <CardContent className="p-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Default value</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Effective date</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assumptions.map((item) => (
                <TableRow key={item[0]}>
                  <TableCell className="font-medium">{item[0]}</TableCell>
                  <TableCell>{item[1]}</TableCell>
                  <TableCell>{item[2]}</TableCell>
                  <TableCell>{item[3]}</TableCell>
                  <TableCell>{item[4]}</TableCell>
                  <TableCell>{item[5]}</TableCell>
                  <TableCell>
                    <Badge variant="battery">Active</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
