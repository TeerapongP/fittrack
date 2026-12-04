
import { mkdir, writeFile } from "node:fs/promises";
import type { FullConfig, FullResult, Reporter, Suite } from "@playwright/test/reporter";

const inline = (value: string) => value.replace(/[\r\n]+/g, " ").replace(/\|/g, "\\|");

export default class SummaryReporter implements Reporter {
  private suite?: Suite;

  onBegin(_config: FullConfig, suite: Suite) {
    this.suite = suite;
  }

  async onEnd(result: FullResult) {
    const tests = this.suite?.allTests() ?? [];
    const passed = tests.filter((test) => test.outcome() === "expected").length;
    const failed = tests.filter((test) => test.outcome() === "unexpected");
    const skipped = tests.filter((test) => test.outcome() === "skipped").length;
    const flaky = tests.filter((test) => test.outcome() === "flaky");
    const attempted = tests.length - skipped;
    const rate = attempted ? `${(passed / attempted * 100).toFixed(1)}% (${passed}/${attempted} non-skipped)` : "N/A";
    const projects = (this.suite?.suites ?? []).map((project) => {
      const counts = project.allTests();
      const executed = counts.filter((test) => test.results.some((attempt) => attempt.status !== "skipped")).length;
      return `- ${inline(project.title)}: ${executed} executed out of ${counts.length}`;
    });
    const details = [...failed, ...flaky].map((test) => {
      const project = test.parent.project()?.name ?? "chromium";
      const error = test.results.flatMap((attempt) => attempt.errors).find((entry) => entry.message)?.message ?? "See HTML report";
      const reason = error.replace(/\x1b\[[0-9;]*m/g, "").split("\n").find((line) => line.trim()) ?? "See HTML report";
      return [
        `- ${inline(test.titlePath().filter(Boolean).join(" / "))} (${test.outcome()})`,
        `  - ${inline(reason)}`,
        `  - Reproduce: npx playwright test ${test.location.file.replaceAll("\\", "/")}:${test.location.line} --project=${project}`,
      ].join("\n");
    });

    await mkdir("reports", { recursive: true });
    await writeFile("reports/test-summary.md", [
      "# FITTRACK Playwright execution",
      "",
      `Status: ${result.status}. Duration: ${(result.duration / 1000).toFixed(1)} s.`,
      "",
      "| Total | Passed | Failed | Skipped | Flaky | Pass rate |",
      "| ---: | ---: | ---: | ---: | ---: | --- |",
      `| ${tests.length} | ${passed} | ${failed.length} | ${skipped} | ${flaky.length} | ${rate} |`,
      "",
      "## Projects",
      "",
      ...projects,
      "",
      "## Failed and flaky tests",
      "",
      ...(details.length ? details : ["None."]),
      "",
      "## Known defects and coverage gaps",
      "",
      "See the FITTRACK testing guide (docs/TESTING.md) for known defects, feature gaps, and the Supabase prerequisites. A passing browser suite does not establish database isolation.",
      "",
      "Repeat the primary browser checks with `npm run test:e2e:chromium`. Open the HTML report with `npm run test:e2e:report`.",
      "",
    ].join("\n"));
  }
}
