import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoAuditLogs, archetypes } from "@/lib/demo-data";

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Admin console" description="Manage assumptions, tariffs, archetypes, users, properties, scenario outputs and audit records." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminMetric label="Archetypes" value={String(archetypes.length)} />
        <AdminMetric label="Assumptions" value="42" />
        <AdminMetric label="Audit events" value={String(demoAuditLogs.length)} />
        <AdminMetric label="Error logs" value="0" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Admin capabilities</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-muted-foreground">
            <p>Manage default assumptions, major-load profiles, solar performance factors, battery settings and weather assumptions.</p>
            <p>Review users, properties, scenario outputs, API connections and error logs.</p>
            <p>Admin and operator roles should be enforced with Firebase custom claims and Firestore security rules.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Role model</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p>Homeowner: own properties only.</p>
            <p>Consultant: assigned properties.</p>
            <p>Admin: admin tables and audit views.</p>
            <p>Super Admin: all records.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function AdminMetric({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
