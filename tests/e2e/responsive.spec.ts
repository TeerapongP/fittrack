import { expect, test } from "../fixtures/app";
import { weights } from "../test-data/fitness";

test.describe("responsive data and navigation", () => {
  test.use({ initialRecords: { weights } });

  test("shows a chart and keeps controls reachable on desktop, tablet, and mobile", async ({ page, dashboard, isMobile }) => {
    const widths = isMobile ? [320, 390] : [1440, 768];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expect(dashboard.chart).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect.poll(async () => {
        const chart = await dashboard.chart.boundingBox();
        return Boolean(chart && chart.width > 160 && chart.x >= 0 && chart.x + chart.width <= width);
      }, { message: "The resized chart fits inside the viewport" }).toBe(true);

      if (width >= 768) {
        await expect(dashboard.mainNav).toBeVisible();
        await expect(dashboard.mobileNav).toBeHidden();
        continue;
      }

      await expect(dashboard.mobileNav).toBeVisible();
      const navigation = await dashboard.mobileNav.boundingBox();
      const quickAdd = await dashboard.quickAdd.boundingBox();
      expect(navigation).not.toBeNull();
      expect(quickAdd).not.toBeNull();
      if (!quickAdd || !navigation) throw new Error("Missing mobile controls");
      expect(quickAdd.width).toBeGreaterThanOrEqual(44);
      expect(quickAdd.height).toBeGreaterThanOrEqual(44);
      expect(quickAdd.y).toBeLessThanOrEqual(navigation.y + navigation.height);
      expect(quickAdd.y + quickAdd.height).toBeGreaterThanOrEqual(navigation.y);
      for (const button of await dashboard.mobileNav.getByRole("button").all()) {
        const { targetHeight, textWidth, buttonWidth } = await button.evaluate((element) => ({
          targetHeight: element.getBoundingClientRect().height,
          textWidth: element.querySelector("span")?.scrollWidth ?? 0,
          buttonWidth: element.clientWidth,
        }));
        expect(targetHeight).toBeGreaterThanOrEqual(44);
        expect(textWidth).toBeLessThanOrEqual(buttonWidth);
      }
      await dashboard.quickAdd.click();
      const dialog = page.getByRole("dialog", { name: "Log activity" });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel("Duration (minutes)")).toBeVisible();
      await dialog.getByRole("button", { name: "Cancel" }).click();
    }
  });
});
