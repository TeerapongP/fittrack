import { expect, type Page } from "@playwright/test";

type Destination = "Overview" | "Weight" | "Activities" | "Goals" | "Settings";
const mobileLabels: Partial<Record<Destination, string>> = {
  Overview: "Home", Weight: "Progress", Activities: "Activity", Settings: "Profile",
};
const headings: Record<Destination, string> = {
  Overview: "Overview", Weight: "Weight", Activities: "Activity", Goals: "Your goals", Settings: "Your profile",
};

export class DashboardPage {
  constructor(private readonly page: Page) {}

  get mainNav() { return this.page.getByRole("navigation", { name: "Main navigation" }); }
  get mobileNav() { return this.page.getByRole("navigation", { name: "Mobile navigation" }); }
  get chart() { return this.page.getByRole("application", { name: "Weight measurements over time" }); }
  get quickAdd() { return this.page.getByRole("button", { name: "Quick add", exact: true }); }

  async open() {
    await this.page.goto("/");
    await expect(this.page.getByRole("heading", { name: "Overview", exact: true })).toBeVisible();
    await expect(this.page.getByRole("status", { name: "Loading dashboard" })).toHaveCount(0);
  }

  async navigate(destination: Destination) {
    const mobileLabel = mobileLabels[destination];
    if (await this.mobileNav.isVisible()) {
      if (mobileLabel) {
        await this.mobileNav.getByRole("button", { name: mobileLabel, exact: true }).click();
        await expect(this.page.getByRole("heading", { name: headings[destination], exact: true })).toBeVisible();
        return;
      }
      await this.page.getByRole("button", { name: "Open menu" }).click();
    }
    const name = destination === "Goals" ? /^Goals(?: \d+)?$/ : destination;
    await this.mainNav.getByRole("button", { name, exact: true }).click();
    await expect(this.page.getByRole("heading", { name: headings[destination], exact: true })).toBeVisible();
  }
}
