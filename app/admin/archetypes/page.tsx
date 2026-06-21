import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { archetypes } from "@/lib/demo-data";

export default function AdminArchetypesPage() {
  return (
    <>
      <PageHeader title="Demand archetypes" description="Default household archetypes pre-populate 80 to 90 percent of assumptions." actions={<Button>New archetype</Button>} />
      <Card>
        <CardHeader>
          <CardTitle>Archetype library</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Default?</TableHead>
                <TableHead>Monthly baseline</TableHead>
                <TableHead>Major load profiles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {archetypes.map((name, index) => (
                <TableRow key={name}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>{index === 0 ? "Yes" : "No"}</TableCell>
                  <TableCell>{index === 0 ? "770 to 760 kWh" : "Configured in seed data"}</TableCell>
                  <TableCell>{index === 0 ? "Solar, battery, spa, home office" : "Editable"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
