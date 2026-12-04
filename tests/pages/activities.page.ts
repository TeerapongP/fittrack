import { type Page } from "@playwright/test";
import { type Activity } from "../../lib/domain";
import { DashboardPage } from "./dashboard.page";
import { EntryDialog } from "./entry.page";

export class ActivitiesPage {
  readonly entry: EntryDialog;

  constructor(private readonly page: Page, private readonly dashboard: DashboardPage) {
    this.entry = new EntryDialog(page, "Log activity");
  }

  async openEntry() {
    await this.dashboard.navigate("Activities");
    await this.page.getByRole("region", { name: "Activity history" })
      .getByRole("button", { name: "Log activity", exact: true }).click();
  }

  async log({ type, date, duration, distance }: { type: Activity["type"]; date: string; duration: string; distance: string }) {
    await this.openEntry();
    await this.entry.dialog.getByRole("combobox", { name: "Activity" }).click();
    await this.page.getByRole("option", { name: type, exact: true }).click();
    await this.entry.field("Date").fill(date);
    await this.entry.field("Duration (minutes)").fill(duration);
    await this.entry.field("Distance (km) · enter 0 if not applicable").fill(distance);
    await this.entry.submit();
  }
}
