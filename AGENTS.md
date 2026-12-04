<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## FITTRACK project notes

- Keep the app local-first only when Supabase environment is not configured; clearly label the mode.
- Never populate health metrics with sample/fabricated records.
- Parse browser storage and external data at boundaries with the domain Zod schemas.
- Keep service-role credentials server-only. Preserve owner-scoped RLS in migrations.
- Do not cache authenticated health data, GPS samples, or progress photos in the service worker.
- Run `npm run typecheck`, `npm test`, `npm run lint`, `npm run test:e2e`, and `npm run build` before reporting a completed implementation.
- Do not claim live Supabase behavior unless verified against a configured project.
