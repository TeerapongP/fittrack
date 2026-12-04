import { expect, test } from "../fixtures/app";
import type { Activity } from "../../lib/domain";

const cases = [
  { type: "Walking", duration: "30", distance: "3", pace: "10:00 /km" },
  { type: "Outdoor run", duration: "25", distance: "5", pace: "5:00 /km" },
  { type: "Walk-run", duration: "22", distance: "3", pace: "7:20 /km" },
] satisfies Array<{ type: Activity["type"]; duration: string; distance: string; pace: string }>;

for (const row of cases) {
  test(`records ${row.type}, calculates pace, and persists after refresh`, async ({ page, dashboard, activities }) => {
    await activities.log({ ...row, date: "2026-12-05" });
    const history = page.getByRole("region", { name: "Activity history" });
    await expect(history.getByText(row.type, { exact: true })).toBeVisible();
    await expect(history.getByText(row.pace, { exact: true })).toBeVisible();
    await page.reload();
    await dashboard.navigate("Activities");
    await expect(history.getByText(row.pace, { exact: true })).toBeVisible();
    await expect(history.getByText(`${row.distance} km`, { exact: true })).toBeVisible();
    await history.getByRole("button", { name: `Delete ${row.type}`, exact: true }).click();
    await expect(history.getByText("No activities recorded yet")).toBeVisible();
  });
}

test("validates activity duration and distance while allowing zero-distance workouts", async ({ page, activities }) => {
  await activities.openEntry();
  const duration = activities.entry.field("Duration (minutes)");
  const distance = activities.entry.field("Distance (km) · enter 0 if not applicable");

  await duration.fill("0");
  await activities.entry.save.click();
  expect(await duration.evaluate((field) => field instanceof HTMLInputElement && field.validity.rangeUnderflow)).toBe(true);
  await duration.fill("25");
  await distance.fill("-1");
  await activities.entry.save.click();
  expect(await distance.evaluate((field) => field instanceof HTMLInputElement && field.validity.rangeUnderflow)).toBe(true);

  await distance.fill("1001");
  await activities.entry.save.click();
  await expect(activities.entry.feedback).toBeVisible();
  await distance.fill("0");
  await activities.entry.dialog.getByRole("combobox", { name: "Activity" }).click();
  await page.getByRole("option", { name: "Strength", exact: true }).click();
  await activities.entry.submit();
  const history = page.getByRole("region", { name: "Activity history" });
  await expect(history.getByText("Strength", { exact: true })).toBeVisible();
  await expect(history.getByText("—", { exact: true })).toBeVisible();
});

test("shows the existing walk-run guidance", async ({ page, dashboard }) => {
  await dashboard.navigate("Activities");
  await expect(page.getByRole("heading", { name: "Beginner walk-run template" })).toBeVisible();
  await expect(page.getByText(/rest if you feel pain/)).toBeVisible();
});
