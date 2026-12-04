import { expect, test } from "../fixtures/app";
import { activityLogs, weights } from "../test-data/fitness";

test.use({
  initialRecords: {
    weights,
    activities: activityLogs,
    goals: [{ id: "visual-goal", title: "Walk 5 km", unit: "km", target: 5, done: true }],
  },
});

test.beforeEach(async ({ page }) => {
  await expect(page.getByRole("button", { name: "Open Next.js Dev Tools" })).toHaveCount(0);
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "android-width", width: 393, height: 873 },
  { name: "iphone-width", width: 390, height: 844 },
]) {
  test(`overview visual at ${viewport.name} width`, async ({ page, dashboard }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await expect(dashboard.chart).toBeVisible();
    await expect(page.getByText("1 of 1 goals completed")).toBeVisible();
    await expect(page).toHaveScreenshot(`overview-${viewport.name}.png`, {
      fullPage: true,
      animations: "disabled",
      maxDiffPixelRatio: 0.005,
    });
  });
}

test("activity entry dialog visual", async ({ page, dashboard, activities }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await dashboard.navigate("Activities");
  await activities.openEntry();
  await expect(activities.entry.dialog).toBeVisible();
  await expect(activities.entry.dialog).toHaveScreenshot("activity-entry.png", { animations: "disabled", maxDiffPixelRatio: 0.005 });
});

for (const view of [
  { destination: "Weight", file: "weight-history.png" },
  { destination: "Goals", file: "goals.png" },
  { destination: "Settings", file: "settings.png" },
] as const) {
  test(`${view.destination} visual`, async ({ dashboard, page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await dashboard.navigate(view.destination);
    if (view.destination === "Weight") await expect(dashboard.chart).toBeVisible();
    await expect(page).toHaveScreenshot(view.file, { fullPage: true, animations: "disabled", maxDiffPixelRatio: 0.005 });
  });
}
