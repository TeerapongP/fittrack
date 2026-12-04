import { test as base } from "@playwright/test";
import { DashboardPage } from "../pages/dashboard.page";
import { WeightPage } from "../pages/weight.page";
import { ActivitiesPage } from "../pages/activities.page";
import { GoalsPage } from "../pages/goals.page";
import { fixedNow, localDataKey } from "../setup/environment";
import type { FitTrackData } from "../../lib/domain";

type Fixtures = {
  dashboard: DashboardPage;
  weight: WeightPage;
  activities: ActivitiesPage;
  goals: GoalsPage;
  initialRecords: Partial<FitTrackData> | null;
  appReady: void;
};

export const test = base.extend<Fixtures>({
  initialRecords: [null, { option: true }],
  dashboard: async ({ page }, provide) => { await provide(new DashboardPage(page)); },
  weight: async ({ page, dashboard }, provide) => { await provide(new WeightPage(page, dashboard)); },
  activities: async ({ page, dashboard }, provide) => { await provide(new ActivitiesPage(page, dashboard)); },
  goals: async ({ page, dashboard }, provide) => { await provide(new GoalsPage(page, dashboard)); },
  appReady: [async ({ page, dashboard, initialRecords }, provide) => {
    await page.clock.setFixedTime(fixedNow);
    if (initialRecords) {
      await page.addInitScript(({ key, records }) => {
        if (sessionStorage.getItem("fixture-initialized")) return;
        localStorage.setItem(key, JSON.stringify({ weights: [], activities: [], goals: [], profile: {}, ...records }));
        sessionStorage.setItem("fixture-initialized", "true");
      }, { key: localDataKey, records: initialRecords });
    }
    await dashboard.open();
    await provide();
  }, { auto: true }],
});

export { expect } from "@playwright/test";
