
# FITTRACK testing

Run these commands from the project directory with Node.js 24.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

For the fast local loop, use `npm run test:e2e:chromium`. The `test:e2e:ui`, `test:e2e:headed`, and `test:e2e:debug` scripts provide interactive Playwright modes. Open the last HTML report with `npm run test:e2e:report`.

## Isolation and reports

Playwright launches its own app server on `http://127.0.0.1:3219` and refuses to share a running server on that port. Each browser scenario gets a fresh context, synthetic inputs, and no real personal data. Persistence checks exercise the app's real browser storage. Some read-only calculation and visual cases start with explicitly seeded synthetic records. The skeleton scenario blocks app scripts to inspect the server-rendered loading state. The credential test injects a synthetic server-only value and looks for it in HTML and delivered JavaScript.

- HTML overview and drill-down are in `playwright-report/`.
- Machine-readable results are in `reports/junit.xml`. A Markdown summary in `reports/test-summary.md` records the pass rate for non-skipped cases, failures, retries, and project counts.
- Playwright captures screenshots and retains video on failure. It records traces on the first retry. CI retries once, fails on flaky tests, and uploads results even on failure.
- The matrix runs desktop Chromium, Firefox, WebKit, Mobile Chrome (Android emulation), and Mobile Safari (iPhone emulation). Tablet sizes are checked explicitly within the responsive test. This is browser emulation, not testing on physical devices.

## Visual baselines

The Windows Chromium project compares four overview widths, the activity entry dialog, and the weight, goals, and settings screens using the baseline PNG files in `tests/baselines/visual-windows/`. Windows CI uses those baselines. The separate Linux job runs the cross-browser functional matrix. Screenshot baselines are intentionally OS-specific because font rasterization varies across platforms. The test server hides the Next.js dev badge, which otherwise covers the Home button in the mobile layout.

To change an approved baseline, run `npm run test:e2e:visual -- --update-snapshots=changed` on Windows and review the expected, actual, and diff images before committing the change. To add a new baseline, use `--update-snapshots=missing`. Ordinary runs never replace the reference screenshots.

## Executed browser coverage and application gaps

| Area | Current coverage | Remaining app feature or prerequisite |
| --- | --- | --- |
| Dashboard | Navigation, empty and loading states, unreadable storage, chart, recorded weight change and seven-day activity totals | Dedicated analytics page and date range controls |
| Weight | Log, validation, history, seven-day average, deletion and reload persistence | Edit, date filters, automatic progress toward weight targets |
| Activity | Walking, running, walk-run, duration and distance validation, pace, history, deletion and reload persistence | Edit, speed display, monthly distance, filtering, interval configuration |
| Workout planner | Existing static beginner instructions | Plan creation, interval and distance goals, schedule, rest days, completion, feedback and history |
| Goals | Weight and distance goals, manual completion, progress count and persistence | Edit, deletion and automatic metric-based progress |
| Settings | Profile, height, target weight, timezone, dark mode and CSV/JSON downloads | Language selection |
| Security | Literal rendering of markup-like notes, synthetic credential exposure check, preservation of unreadable local data | App registration, sign-in/errors/required fields, protected routes, authenticated sessions, logout and private photo access. Browser-local data storage does not establish separate user accounts. |

CSV checks the current combined weight and activity export. JSON checks the full local dataset schema and saved fixtures.

### Defects found during verification

- WebKit let Tab leave the dialog controls under its default keyboard behavior. The dialog now cycles focus forward and backward, and the existing Escape regression test covers both directions.
- The Next.js development badge intercepted taps over Home on mobile. The isolated test server disables that badge; it is absent from production builds.
- Mobile WebKit could briefly expose the previous chart width while resizing to 320 px. The chart frame clips that drawing until it fits, so it cannot push the page wider.

## Optional local Supabase RLS check

This separate API integration test uses two real Supabase Auth users, the public anon key for their clients, and the local service-role key only for disposable user setup and cleanup. It checks owner insert/read, cross-account read/update/delete, forged ownership on insert, and anonymous access against the real database. It does not replace browser auth tests.

Prerequisites are a disposable local Supabase stack at `http://127.0.0.1:54321`, both repository migrations applied, and the stack's own anon and service-role credentials. If there is no CLI configuration, initialize one locally with the Supabase CLI before starting and resetting the disposable local database. Set `FITTRACK_E2E_SUPABASE=1`, `FITTRACK_E2E_SUPABASE_ANON_KEY`, and `FITTRACK_E2E_SUPABASE_SERVICE_ROLE_KEY` in the shell environment without writing key values into the repository. Run `npm run test:e2e -- --project=supabase-local`. The test rejects any URL other than the loopback endpoint. The default CI jobs do not provision Supabase or receive its credentials.

In this workspace the Docker Linux engine was unavailable and nothing was listening at the local Supabase endpoint. Live RLS therefore remains unverified in this run. See the Playwright report for the browser checks that did execute.
