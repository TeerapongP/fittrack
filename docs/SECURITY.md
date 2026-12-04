# Security

## Implemented artifacts

- SQL enables RLS for user-owned tables and limits operations to the authenticated owner.
- Photo bucket is private with type/size limits and user-folder read/write/delete policies.
- No service-role key is bundled in client code. `.env.example` marks it server-only.
- PWA service worker caches only the static offline fallback, never app pages, API responses, health records, or photos.
- Local preview is labeled and stores data only in browser localStorage.

## Not yet verified or implemented

Supabase auth/session refresh, server-side authorization, storage signed-URL flows, photo metadata stripping, and cross-user policy tests require Supabase setup and are not wired. Do not use local mode for sensitive records on a shared device. The database migration includes a placeholder `encrypted_credentials` column; token encryption and integration storage must be designed before OAuth work.
