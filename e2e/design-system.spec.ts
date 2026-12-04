
import { expect, test, type Locator } from "@playwright/test";

function luminance(rgb: string) {
  const channels = (rgb.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  if (channels.length !== 3) throw new Error(`Expected a computed RGB color, got ${rgb}`);
  return channels.map((channel) => channel / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

async function expectTextContrast(text: Locator, background: Locator) {
  const foregroundColor = await text.evaluate((element) => getComputedStyle(element).color);
  const backgroundColor = await background.evaluate((element) => getComputedStyle(element).backgroundColor);
  const [bright, dark] = [luminance(foregroundColor), luminance(backgroundColor)].sort((a, b) => b - a);
  expect((bright + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
}

test("uses the light palette by default, with responsive navigation and usable contrast", async ({ page, isMobile }) => {
  // Light remains the default even when the OS is set to dark.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.getByText("Your trend starts here")).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(240, 247, 255)");
  const trend = page.getByRole("region", { name: "Weight trend" });
  const featured = page.getByRole("group", { name: "Current weight" });
  await expect(trend).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(featured).toHaveCSS("background-color", "rgb(37, 99, 235)");
  await expectTextContrast(page.locator("main p.text-muted-foreground").first(), page.locator("body"));
  await expectTextContrast(trend.locator("[data-slot='card-description']"), trend);

  if (!isMobile) {
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await page.setViewportSize({ width: 767, height: 1024 });
  }
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("button", { name: "Home" })).toHaveAttribute("aria-current", "page");
  await expect(mobileNav.getByRole("button", { name: "Quick Add" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => window.innerWidth));
  await page.setViewportSize({ width: 320, height: 720 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => window.innerWidth));
});

test("stores dark mode and restores it on reload without changing logged data", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("fittrack.local.v1") !== null) return;
    localStorage.setItem("fittrack.local.v1", JSON.stringify({
      weights: [
        { id: "a", date: "2026-12-01", weightKg: 91 },
        { id: "b", date: "2026-12-02", weightKg: 89 },
      ],
      activities: [],
      goals: [{ id: "g", title: "Walk 5 km", target: 5, unit: "km", done: true }],
      profile: {},
    }));
  });
  await page.goto("/");
  await expect(page.getByRole("progressbar", { name: "Goals completed" })).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("application", { name: "Weight measurements over time" })).toBeVisible();

  if (isMobile) {
    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Profile" }).click();
  } else {
    await page.getByRole("button", { name: "Settings", exact: true }).click();
  }
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const original = await page.evaluate(() => localStorage.getItem("fittrack.local.v1"));
  await page.reload();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 19, 36)");
  await expect(page.locator("meta[name='theme-color']")).toHaveAttribute("content", "#0b1324");
  await expectTextContrast(page.locator("main p.text-muted-foreground").first(), page.locator("body"));
  await expectTextContrast(page.getByRole("region", { name: "Weight trend" }).locator("[data-slot='card-description']"), page.getByRole("region", { name: "Weight trend" }));
  await expect(page.getByText("89 kg").first()).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("fittrack.local.v1"))).toBe(original);
});

test("shows a reduced-motion skeleton before hydration", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/_next/**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("status", { name: "Loading dashboard" })).toBeVisible();
  await expect(page.locator("[data-slot='skeleton']").first()).toHaveCSS("animation-name", "none");
  await expect(page.getByText("Your trend starts here")).toHaveCount(0);
});

test("the entry dialog contains keyboard focus and restores it on Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Log weight" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Log weight" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate((element) => element.contains(document.activeElement) || document.activeElement instanceof HTMLElement && document.activeElement.hasAttribute("data-base-ui-focus-guard"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
