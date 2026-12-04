create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'My profile', starting_weight_kg numeric(6,2), target_weight_kg numeric(6,2), height_cm numeric(5,2), timezone text not null default 'Asia/Bangkok', language text not null default 'th', units text not null default 'metric', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (starting_weight_kg is null or starting_weight_kg between 1 and 500), check (target_weight_kg is null or target_weight_kg between 1 and 500), check (height_cm is null or height_cm between 30 and 250), check (units in ('metric','imperial'))
);

create table public.weight_logs (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, measured_at timestamptz not null, weight_kg numeric(6,2) not null check(weight_kg between 1 and 500), body_fat_pct numeric(5,2) check(body_fat_pct between 0 and 100), muscle_mass_kg numeric(6,2) check(muscle_mass_kg > 0), notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index weight_logs_user_time_idx on public.weight_logs(user_id, measured_at desc);

create table public.body_measurements (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, measured_at timestamptz not null, waist_cm numeric(6,2) check(waist_cm > 0), chest_cm numeric(6,2) check(chest_cm > 0), hip_cm numeric(6,2) check(hip_cm > 0), shoulder_cm numeric(6,2) check(shoulder_cm > 0), upper_arm_cm numeric(6,2) check(upper_arm_cm > 0), thigh_cm numeric(6,2) check(thigh_cm > 0), body_fat_pct numeric(5,2) check(body_fat_pct between 0 and 100), notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index body_measurements_user_time_idx on public.body_measurements(user_id, measured_at desc);

create table public.activities (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, provider text not null default 'manual', provider_activity_id text, activity_type text not null check(activity_type in ('walking','outdoor_running','walk_run','treadmill','cycling','swimming','strength','other')), started_at timestamptz not null, duration_seconds integer not null check(duration_seconds > 0), distance_m numeric(12,2) check(distance_m >= 0), avg_heart_rate integer check(avg_heart_rate between 1 and 300), max_heart_rate integer check(max_heart_rate between 1 and 300), active_calories integer check(active_calories >= 0), total_calories integer check(total_calories >= 0), steps integer check(steps >= 0), elevation_gain_m numeric(8,2) check(elevation_gain_m >= 0), cadence numeric(6,2) check(cadence >= 0), perceived_exertion smallint check(perceived_exertion between 1 and 10), notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,provider,provider_activity_id));
create index activities_user_started_idx on public.activities(user_id, started_at desc);
create table public.activity_laps (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, activity_id uuid not null references public.activities(id) on delete cascade, lap_number integer not null check(lap_number > 0), duration_seconds integer not null check(duration_seconds > 0), distance_m numeric(12,2) check(distance_m >= 0), avg_heart_rate integer check(avg_heart_rate between 1 and 300), unique(activity_id,lap_number));
create table public.activity_samples (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, activity_id uuid not null references public.activities(id) on delete cascade, sampled_at timestamptz not null, latitude double precision, longitude double precision, heart_rate integer check(heart_rate between 1 and 300), cadence numeric(6,2), altitude_m numeric(8,2), check(latitude is null or latitude between -90 and 90), check(longitude is null or longitude between -180 and 180));
create index activity_samples_activity_time_idx on public.activity_samples(activity_id,sampled_at);

create table public.goals (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, goal_type text not null check(goal_type in ('target_weight','target_waist','weekly_walking_distance','weekly_running_distance','workout_frequency','daily_steps','sleep_duration','custom')), title text not null check(length(title) between 1 and 120), target_value numeric(12,2) not null check(target_value > 0), unit text not null, starts_on date not null default (now() at time zone 'utc')::date, target_date date, completed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(target_date is null or target_date >= starts_on));
create index goals_user_active_idx on public.goals(user_id,target_date) where completed_at is null;
create table public.workout_plans (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, title text not null, activity_type text not null, target_distance_m numeric(10,2) check(target_distance_m > 0), target_duration_seconds integer check(target_duration_seconds > 0), schedule jsonb not null default '[]', intervals jsonb not null default '[]', active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.workout_sessions (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, plan_id uuid references public.workout_plans(id) on delete set null, scheduled_for timestamptz, activity_id uuid references public.activities(id) on delete set null, status text not null check(status in ('planned','completed','skipped')), perceived_exertion smallint check(perceived_exertion between 1 and 10), discomfort_reported boolean not null default false, discomfort_notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table public.food_items (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, name text not null, serving_size text not null, calories numeric(8,2) check(calories >= 0), protein_g numeric(7,2) check(protein_g >= 0), carbohydrates_g numeric(7,2) check(carbohydrates_g >= 0), fat_g numeric(7,2) check(fat_g >= 0), is_favorite boolean not null default false, is_estimate boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.food_logs (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, food_item_id uuid references public.food_items(id) on delete set null, meal_category text not null check(meal_category in ('breakfast','lunch','dinner','snack')), food_name text not null, serving_size text not null, logged_at timestamptz not null, calories numeric(8,2) check(calories >= 0), protein_g numeric(7,2) check(protein_g >= 0), carbohydrates_g numeric(7,2) check(carbohydrates_g >= 0), fat_g numeric(7,2) check(fat_g >= 0), notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.sleep_logs (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, bedtime timestamptz not null, wake_time timestamptz not null, sleep_quality smallint check(sleep_quality between 1 and 5), resting_heart_rate integer check(resting_heart_rate between 1 and 300), fatigue_level smallint check(fatigue_level between 1 and 5), notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(wake_time > bedtime));
create index sleep_logs_user_bedtime_idx on public.sleep_logs(user_id,bedtime desc);
create table public.water_logs (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, consumed_at timestamptz not null, volume_ml integer not null check(volume_ml > 0), created_at timestamptz not null default now());
create index water_logs_user_time_idx on public.water_logs(user_id,consumed_at desc);
create table public.integrations (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, provider text not null, provider_user_id text, encrypted_credentials text, scopes text[] not null default '{}', connected_at timestamptz, revoked_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,provider));
create table public.sync_logs (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, integration_id uuid references public.integrations(id) on delete set null, started_at timestamptz not null default now(), finished_at timestamptz, status text not null check(status in ('running','succeeded','failed','cancelled')), imported_count integer not null default 0 check(imported_count >= 0), error_code text, created_at timestamptz not null default now());
create table public.user_preferences (user_id uuid primary key references auth.users(id) on delete cascade, language text not null default 'th', timezone text not null default 'Asia/Bangkok', unit_system text not null default 'metric' check(unit_system in ('metric','imperial')), theme text not null default 'system' check(theme in ('dark','light','system')), updated_at timestamptz not null default now());

create table public.progress_photos (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, storage_path text not null unique, category text not null check(category in ('front','side','back')), captured_at date not null, notes text not null default '', created_at timestamptz not null default now());
create index progress_photos_user_date_idx on public.progress_photos(user_id,captured_at desc);

do $$ declare t text; begin
 foreach t in array array['profiles','weight_logs','body_measurements','activities','activity_laps','activity_samples','goals','workout_plans','workout_sessions','food_items','food_logs','sleep_logs','water_logs','integrations','sync_logs','progress_photos'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = id)',t||'_owner_select',t);
  execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = id)',t||'_owner_insert',t);
  execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id)',t||'_owner_update',t);
  execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = id)',t||'_owner_delete',t);
 end loop;
end $$;
-- profiles is keyed by id; user-owned records use user_id, so replace generated policies.
drop policy profiles_owner_select on public.profiles; drop policy profiles_owner_insert on public.profiles; drop policy profiles_owner_update on public.profiles; drop policy profiles_owner_delete on public.profiles;
create policy profiles_owner_select on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profiles_owner_insert on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_owner_update on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy profiles_owner_delete on public.profiles for delete to authenticated using ((select auth.uid()) = id);
-- Other tables are owned through user_id. Replace the policies created above with the correct owner column.
do $$ declare t text; begin foreach t in array array['weight_logs','body_measurements','activities','activity_laps','activity_samples','goals','workout_plans','workout_sessions','food_items','food_logs','sleep_logs','water_logs','integrations','sync_logs','progress_photos'] loop
 execute format('drop policy %I on public.%I',t||'_owner_select',t); execute format('drop policy %I on public.%I',t||'_owner_insert',t); execute format('drop policy %I on public.%I',t||'_owner_update',t); execute format('drop policy %I on public.%I',t||'_owner_delete',t);
 execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)',t||'_owner_select',t);
 execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',t||'_owner_insert',t);
 execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',t||'_owner_update',t);
 execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',t||'_owner_delete',t);
 end loop; end $$;
alter table public.user_preferences enable row level security;
create policy preferences_owner_select on public.user_preferences for select to authenticated using ((select auth.uid()) = user_id);
create policy preferences_owner_insert on public.user_preferences for insert to authenticated with check ((select auth.uid()) = user_id);
create policy preferences_owner_update on public.user_preferences for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy preferences_owner_delete on public.user_preferences for delete to authenticated using ((select auth.uid()) = user_id);

do $$ declare t text; begin foreach t in array array['profiles','weight_logs','body_measurements','activities','goals','workout_plans','workout_sessions','food_items','food_logs','sleep_logs','integrations','user_preferences'] loop execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()',t||'_set_updated_at',t); end loop; end $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('progress-photos','progress-photos',false,10485760,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy "private photos select own" on storage.objects for select to authenticated using (bucket_id='progress-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "private photos insert own" on storage.objects for insert to authenticated with check (bucket_id='progress-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "private photos delete own" on storage.objects for delete to authenticated using (bucket_id='progress-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
