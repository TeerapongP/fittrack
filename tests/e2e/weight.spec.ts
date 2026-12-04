import { expect, test } from "../fixtures/app";
import { weights } from "../test-data/fitness";

test("logs weight, reloads it, and deletes it from history and dashboard", async ({ page, dashboard, weight }) => {
  await weight.log({ date: "2026-12-05", weight: "83.2", notes: "Synthetic weigh-in" });
  const row = weight.historyRow("2026-12-05");
  await expect(row).toContainText("83.2 kg");
  await expect(row).toContainText("Synthetic weigh-in");
  await page.reload();
  await dashboard.navigate("Weight");
  await expect(row).toContainText("83.2 kg");
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  await dashboard.navigate("Overview");
  await expect(page.getByText("Your trend starts here")).toBeVisible();
});

test("rejects blank, zero, and out-of-range weight values", async ({ page, weight }) => {
  await weight.openEntry();
  const input = weight.entry.field("Weight (kg)");
  await weight.entry.save.click();
  await expect(input).toBeFocused();
  expect(await input.evaluate((field) => field instanceof HTMLInputElement && field.validity.valueMissing)).toBe(true);

  await input.fill("0");
  await weight.entry.save.click();
  expect(await input.evaluate((field) => field instanceof HTMLInputElement && field.validity.rangeUnderflow)).toBe(true);

  await input.fill("501");
  await weight.entry.save.click();
  await expect(weight.entry.feedback).toBeVisible();
  await expect(weight.entry.dialog).toBeVisible();
  await weight.entry.dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("Measurements you add will be listed here.")).toBeVisible();
});

test.describe("rolling average", () => {
  test.use({ initialRecords: { weights } });

  test("averages each day once and excludes the older measurement", async ({ page, dashboard, weight }) => {
    await dashboard.navigate("Weight");
    await expect(page.getByText("88 kg", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Average of daily summaries")).toBeVisible();
    await expect(weight.historyRow("2026-12-04")).toHaveCount(2);
    await expect(weight.historyRow("2026-11-27")).toContainText("100 kg");
    await expect(dashboard.chart).toBeVisible();
  });
});
