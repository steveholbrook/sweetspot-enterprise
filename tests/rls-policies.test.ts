import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(join(process.cwd(), "supabase/migrations/001_initial_schema.sql"), "utf8");

describe("Supabase RLS migration", () => {
  it("enables RLS on user-owned and admin tables", () => {
    [
      "properties",
      "demand_plans",
      "supply_plans",
      "energy_inventory_items",
      "scenarios",
      "proposals",
      "assumption_values",
      "audit_logs"
    ].forEach((table) => {
      expect(migration).toContain(`alter table public.${table} enable row level security`);
    });
  });

  it("contains core access helper functions", () => {
    expect(migration).toContain("public.can_access_property");
    expect(migration).toContain("public.is_admin");
    expect(migration).toContain("public.is_super_admin");
  });

  it("makes audit logs append-only for clients", () => {
    expect(migration).toContain('create policy "audit append only insert"');
    expect(migration).not.toContain("on public.audit_logs\n  for update");
    expect(migration).not.toContain("on public.audit_logs\n  for delete");
  });
});
