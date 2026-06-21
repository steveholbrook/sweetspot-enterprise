import { expect, test } from "@playwright/test";

test("critical Sweet Spot demo flow", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.goto("/properties/new");
  await expect(page.getByRole("heading", { name: "Create property" })).toBeVisible();
  await expect(page.getByTestId("property-setup-wizard")).toHaveCount(1);
  await page.getByRole("button", { name: "Validate address and continue" }).click();
  await expect(page.getByText("Validated address")).toBeVisible();
  await expect(page.getByText("Solar suitability")).toBeVisible();

  await page.goto("/properties/demo-property/demand");
  await expect(page.getByRole("heading", { name: "Demand plan" })).toBeVisible();
  await expect(page.getByText("Major-load selector")).toBeVisible();

  await page.goto("/properties/demo-property/supply");
  await expect(page.getByRole("heading", { name: "Supply plan" })).toBeVisible();

  await page.goto("/properties/demo-property/inventory");
  await page.getByRole("button", { name: "Proposed upgrade" }).click();
  await expect(page.getByRole("cell", { name: "Smart battery management" })).toBeVisible();

  await page.goto("/properties/demo-property/scenarios");
  await expect(page.getByRole("heading", { name: "Scenario comparison" })).toBeVisible();

  await page.goto("/properties/demo-property/proposal");
  await expect(page.getByRole("heading", { name: "PDF proposal" })).toBeVisible();
  await expect(page.getByText("Customer proposal preview")).toBeVisible();

  await page.goto("/admin/assumptions");
  await expect(page.getByRole("heading", { name: "Assumption management" })).toBeVisible();

  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: "Audit trail" })).toBeVisible();
});
