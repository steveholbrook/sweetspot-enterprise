import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <AppShell>
      <PageHeader title="Settings" description="Profile, organisation, role-based navigation and integration placeholders." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" defaultValue="Demo Consultant" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select id="role" defaultValue="consultant">
                <SelectItem value="homeowner">Homeowner</SelectItem>
                <SelectItem value="consultant">Consultant</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
              </Select>
            </div>
            <Button>Save profile</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Integrations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Google Address Validation API through a server-only Cloudflare/Next route handler.</p>
            <p>Google Solar API through a server-only Cloudflare/Next route handler.</p>
            <p>Weather and Amber adapters are server-side with fallback demo data.</p>
            <p>Cloudflare DNS manages app.sweetspot.com.au, www.sweetspot.com.au and admin.sweetspot.com.au.</p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
