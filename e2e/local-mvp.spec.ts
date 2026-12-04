import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("records and persists a real weight entry", async ({ page }) => {
  await page.getByRole("button", { name: "Log weight" }).first().click();
  await page.getByLabel("Weight (kg)").fill("89.4");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("89.4 kg").first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("89.4 kg").first()).toBeVisible();
});

test("records an activity on mobile layout", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation check");
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Quick Add" }).click();
  await page.getByLabel("Duration (minutes)").fill("35");
  await page.getByLabel("Distance (km) · enter 0 if not applicable").fill("3.2");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("3.2 km").first()).toBeVisible();
});

test("rejects invalid profile changes and keeps existing weight logs after reload", async ({ page, isMobile }) => {
  await page.getByRole("button", { name: "Log weight" }).first().click();
  await page.getByLabel("Weight (kg)").fill("87.3");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("87.3 kg").first()).toBeVisible();

  if (isMobile) {
    await page.getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("button", { name: "Profile" }).click();
  } else {
    await page.getByRole("button", { name: "Settings", exact: true }).click();
  }

  await page.getByLabel("Timezone").fill("Bad/Zone");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText(/Enter a valid timezone/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("87.3 kg").first()).toBeVisible();
});
