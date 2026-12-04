import { expect, test } from "../fixtures/app";
import { activityLogs, weights } from "../test-data/fitness";
import { localDataKey } from "../setup/environment";

test("empty dashboard shows action prompts and allows navigation to every current view", async ({ page, dashboard }) => {
  await expect(page.getByText("Your trend starts here")).toBeVisible();
  await expect(page.getByRole("button", { name: /Current weight.*No measurements yet/ })).toBeVisible();
  await expect(page.getByText("Your first walk belongs here")).toBeVisible();
  for (const destination of ["Weight", "Activities", "Goals", "Settings", "Overview"] as const) {
    await dashboard.navigate(destination);
  }
});

test.describe("persisted dashboard", () => {
  test.use({ initialRecords: { activities: activityLogs, weights } });

  test("uses actual logs for the chart, weight change, and seven-day activity totals", async ({ page, dashboard }) => {
    await page.reload();
    await expect(dashboard.chart).toBeVisible();
    await expect(page.getByRole("button", { name: /Current weight.*87 kg/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Change from first log.*-13 kg/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Distance · 7 days.*2.5 km.*2 activities logged/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Workout time · 7 days.*0h 22m/ })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: /Distance toward/ })).toHaveAttribute("aria-valuenow", "2.5");
  });
});

test("reports unreadable storage without overwriting the existing value", async ({ page }) => {
  const invalid = "{broken-data";
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: localDataKey, value: invalid });
  await page.reload();
  await page.getByRole("button", { name: "Log weight", exact: true }).click();
  await page.getByLabel("Weight (kg)").fill("82");
  const dialog = page.getByRole("dialog", { name: "Log weight" });
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByRole("status")).toHaveText(/Could not save/);
  expect(await page.evaluate((key) => localStorage.getItem(key), localDataKey)).toBe(invalid);
});
