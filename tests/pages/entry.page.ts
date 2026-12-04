import { expect, type Page } from "@playwright/test";

export class EntryDialog {
  constructor(private readonly page: Page, private readonly title: string) {}

  get dialog() { return this.page.getByRole("dialog", { name: this.title, exact: true }); }
  get save() { return this.dialog.getByRole("button", { name: "Save", exact: true }); }
  get feedback() { return this.dialog.getByRole("status"); }
  field(label: string) {
    return this.dialog.getByRole("textbox", { name: label, exact: true })
      .or(this.dialog.getByRole("spinbutton", { name: label, exact: true }))
      .or(this.dialog.getByRole("combobox", { name: label, exact: true }));
  }

  async submit() {
    await this.save.click();
    await expect(this.dialog).toHaveCount(0);
  }
}
