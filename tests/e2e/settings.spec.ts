import { readFile } from "node:fs/promises";
import { expect, test } from "../fixtures/app";
import { activityLogs, weights } from "../test-data/fitness";
import { parseData } from "../../lib/domain";

test("saves profile changes and uses the configured timezone for new entries", async ({ page, dashboard, weight }) => {
  await dashboard.navigate("Settings");
  await page.getByLabel("Display name").fill("FITTRACK QA");
  await page.getByLabel("Height (cm)").fill("172");
  await page.getByLabel("Target weight (kg)").fill("79");
  await page.getByLabel("Timezone").fill("America/Los_Angeles");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Profile updated.");
  await page.reload();
  await dashboard.navigate("Settings");
  await expect(page.getByLabel("Display name")).toHaveValue("FITTRACK QA");
  await expect(page.getByLabel("Height (cm)")).toHaveValue("172");
  await expect(page.getByLabel("Target weight (kg)")).toHaveValue("79");
  await expect(page.getByLabel("Timezone")).toHaveValue("America/Los_Angeles");
  await weight.openEntry();
  await expect(weight.entry.field("Date")).toHaveValue("2026-12-04");
});

test.describe("exports", () => {
  test.use({ initialRecords: { weights, activities: activityLogs } });

  for (const format of ["CSV", "JSON"] as const) {
    test(`downloads ${format} with the saved records`, async ({ page, dashboard }) => {
      await dashboard.navigate("Settings");
      const downloaded = page.waitForEvent("download");
      await page.getByRole("button", { name: `Export ${format}` }).click();
      const download = await downloaded;
      expect(download.suggestedFilename()).toBe(`fittrack-export.${format.toLowerCase()}`);
      const file = await readFile(await download.path(), "utf8");
      if (format === "JSON") {
        const exported = parseData(JSON.parse(file));
        expect(exported.weights).toEqual(weights);
        expect(exported.activities).toEqual(activityLogs);
      } else {
        const lines = file.trim().split(/\r?\n/);
        expect(lines).toHaveLength(1 + weights.length + activityLogs.length);
        expect(lines[0]).toBe("date,weight_kg,activity,duration_min,distance_km");
        expect(lines).toContain("2026-12-05,87,,,");
        expect(lines).toContain("2026-12-05,,Outdoor run,10,1.5");
      }
    });
  }
});
