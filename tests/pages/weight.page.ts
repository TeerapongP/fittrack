import { type Page } from "@playwright/test";
import { DashboardPage } from "./dashboard.page";
import { EntryDialog } from "./entry.page";

export class WeightPage {
  readonly entry: EntryDialog;

  constructor(private readonly page: Page, private readonly dashboard: DashboardPage) {
    this.entry = new EntryDialog(page, "Log weight");
  }

  historyRow(date: string) {
    return this.page.getByRole("row").filter({ has: this.page.getByRole("cell", { name: date, exact: true }) });
  }

  async openEntry() {
    await this.dashboard.navigate("Weight");
    await this.page.getByRole("button", { name: "Add entry" }).click();
  }

  async log({ date, weight, notes }: { date: string; weight: string; notes?: string }) {
    await this.openEntry();
    await this.entry.field("Date").fill(date);
    await this.entry.field("Weight (kg)").fill(weight);
    if (notes) await this.entry.field("Notes · optional").fill(notes);
    await this.entry.submit();
  }
}
