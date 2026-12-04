import { expect, test } from "../fixtures/app";

test("creates weight and distance goals and persists completion progress", async ({ page, dashboard, goals }) => {
  await goals.add({ title: "Reach 85 kg", target: "85", unit: "kg" });
  await goals.add({ title: "Walk a 5 km route", target: "5", unit: "km" });
  const progress = page.getByRole("progressbar", { name: "Goals completed" });
  await expect(progress).toHaveAttribute("aria-valuemax", "2");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByText("Target 85 kg")).toBeVisible();
  await expect(page.getByText("Target 5 km")).toBeVisible();

  await page.getByRole("checkbox", { name: "Complete goal", exact: true }).first().click();
  await expect(progress).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByText("Completed", { exact: true })).toBeVisible();
  await page.reload();
  await expect(progress).toHaveAttribute("aria-valuenow", "1");
  await page.getByRole("checkbox", { name: "Mark goal incomplete", exact: true }).click();
  await dashboard.navigate("Goals");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
});
