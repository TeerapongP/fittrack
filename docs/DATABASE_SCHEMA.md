# Database schema

The initial migration `supabase/migrations/202612050001_initial_schema.sql` defines profiles, weight logs, body measurements, activities, laps, samples, workout plans and sessions, food items and logs, sleep logs, water logs, goals, private progress photos, integrations, sync logs, and user preferences.

User-owned tables have UUID keys, ownership foreign keys, timestamps where appropriate, validation constraints, useful user/date indexes, and authenticated owner-only row policies. Activity provider identifiers are unique per user/provider when supplied. Private progress photos use a non-public bucket, 10 MB limit, JPEG/PNG/WebP allowlist, and user-folder access policies.

The follow-up migration `202612050002_same_owner_foreign_keys.sql` includes `user_id` in links between user-owned rows, so a child record can only reference a parent with the same owner. It preserves cascading deletes for required links and clears only the linked ID for optional ones. If an existing database contains cross-owner links, the migration fails and rolls back. Review those links before retrying.

Apply the migrations through Supabase CLI after linking the project with `supabase db push`. Review the migrations and policies in a disposable Supabase project before production. RLS has not been executed against a configured Supabase project in this workspace.
