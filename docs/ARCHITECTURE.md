# Architecture

## Shape

The project is a Next.js App Router application. `app/page.tsx` owns the browser experience and view composition; `lib/domain.ts` owns the Zod boundary schemas, domain types, calculations, and local export. CSS tokens and responsive behavior live in `app/globals.css`. Versioned PostgreSQL schema and policies live in `supabase/migrations/`.

For the no-credentials preview, browser localStorage is the persistence adapter. Records are parsed from `unknown` at load time and invalid stored data falls back to an empty model. This is not an authentication boundary and is not suitable for shared-device or multi-user use.

The intended production flow is Next.js server components/actions/route handlers → cookie-based Supabase SSR client → PostgreSQL with RLS. Client-side service-role access is forbidden. The preview does not yet connect this flow.

## Ownership

- Domain validation and reusable calculations: `lib/domain.ts`
- Page state, navigation and form orchestration: `app/page.tsx`
- UI styling and breakpoints: `app/globals.css`
- Data contract/security: Supabase migration files
- Unit tests: `lib/domain.test.ts`

## Decision

Two options were considered: require Supabase before the first run, or provide a visibly labeled local adapter and prepare the Supabase boundary. Local mode was selected because no credentials were present and the brief calls for an explicitly labeled local setup. This choice makes the MVP reviewable while keeping cloud auth/persistence as unfinished work.
