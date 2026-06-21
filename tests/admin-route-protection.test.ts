import { describe, expect, it } from "vitest";
import { canAccessAdmin, isAdminRoute, isPublicRoute } from "@/lib/auth/routes";

describe("route protection helpers", () => {
  it("identifies public and protected routes", () => {
    expect(isPublicRoute("/")).toBe(true);
    expect(isPublicRoute("/login")).toBe(true);
    expect(isPublicRoute("/dashboard")).toBe(false);
  });

  it("restricts admin routes to admin roles", () => {
    expect(isAdminRoute("/admin")).toBe(true);
    expect(isAdminRoute("/admin/audit")).toBe(true);
    expect(canAccessAdmin("homeowner")).toBe(false);
    expect(canAccessAdmin("consultant")).toBe(false);
    expect(canAccessAdmin("admin")).toBe(true);
    expect(canAccessAdmin("super_admin")).toBe(true);
  });
});
