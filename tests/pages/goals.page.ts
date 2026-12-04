import { type Page } from "@playwright/test";
import { type Goal } from "../../lib/domain";
import { DashboardPage } from "./dashboard.page";
import { EntryDialog } from "./entry.page";

export class GoalsPage {
  private readonly entry: EntryDialog;

  constructor(private readonly page: Page, private readonly dashboard: DashboardPage) {
    this.entry = new EntryDialog(page, "Create a goal");
  }

  async add({ title, target, unit }: { title: string; target: string; unit: Goal["unit"] }) {
    await this.dashboard.navigate("Goals");
    await this.page.getByRole("button", { name: "New goal", exact: true }).click();
    await this.entry.field("Goal name").fill(title);
    await this.entry.field("Target").fill(target);
    await this.entry.field("Unit").selectOption(unit);
    await this.entry.submit();
  }
}
