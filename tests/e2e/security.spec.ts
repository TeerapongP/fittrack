import { expect, test } from "../fixtures/app";
import { appUrl, serverCredentialCanary } from "../setup/environment";

test("renders markup-like notes as ordinary text", async ({ page, weight }) => {
  const notes = "<strong data-qa-markup>synthetic note</strong>";
  await weight.log({ date: "2026-12-05", weight: "80", notes });
  await expect(page.getByText(notes, { exact: true })).toBeVisible();
  await expect(page.locator("[data-qa-markup]")).toHaveCount(0);
});

test("does not expose the server-only synthetic credential in HTML or app scripts", async ({ page, request }) => {
  const html = await request.get(appUrl);
  expect(html.ok()).toBe(true);
  expect(await html.text()).not.toContain(serverCredentialCanary);

  const scripts = await page.evaluate(() => Array.from(document.scripts, (script) => script.src)
    .filter((src) => src.startsWith(location.origin + "/_next/")));
  expect(scripts.length).toBeGreaterThan(0);
  for (const src of new Set(scripts)) {
    const response = await request.get(src);
    expect(response.ok()).toBe(true);
    expect(await response.text()).not.toContain(serverCredentialCanary);
  }
});
