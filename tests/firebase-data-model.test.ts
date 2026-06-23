import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dataModel = readFileSync(join(process.cwd(), "docs/data-model.md"), "utf8");

describe("Firebase data model documentation", () => {
  it("documents canonical Firestore collections", () => {
    ["properties", "assessments", "catalogueProducts", "reports"].forEach((collection) => {
      expect(dataModel).toContain(collection);
    });
  });
});
