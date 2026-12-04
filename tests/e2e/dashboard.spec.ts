import { expect, test } from "../fixtures/app";
import { activityLogs, weights } from "../test-data/fitness";
import { localDataKey } from "../setup/environment";

test("empty dashboard shows action prompts and allows navigation to every current view", async ({ page, dashboard }) => {
  await expect(page.getByText("Your trend starts here")).toBeVisible();
  await expect(page.getByRole("group", { name: "Current weight" })).toContainText("No measurements yet");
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
    await expect(page.getByRole("group", { name: "Current weight" })).toContainText("87 kg");
    await expect(page.getByRole("group", { name: "Change from first log" })).toContainText("-13 kg");
    await expect(page.getByRole("group", { name: "Distance · 7 days" })).toContainText("2.5 km");
    await expect(page.getByRole("group", { name: "Workout time · 7 days" })).toContainText("0h 22m");
    await expect(page.getByRole("progressbar", { name: /Distance toward/ })).toHaveAttribute("aria-valuemax", "3");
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
