-- Enforce the same owner on both sides of each relationship.
begin;

alter table public.activities add unique (user_id, id);
alter table public.workout_plans add unique (user_id, id);
alter table public.food_items add unique (user_id, id);
alter table public.integrations add unique (user_id, id);

alter table public.activity_laps
  drop constraint activity_laps_activity_id_fkey,
  add constraint activity_laps_owner_activity_id_fkey
    foreign key (user_id, activity_id) references public.activities(user_id, id)
    on delete cascade;

alter table public.activity_samples
  drop constraint activity_samples_activity_id_fkey,
  add constraint activity_samples_owner_activity_id_fkey
    foreign key (user_id, activity_id) references public.activities(user_id, id)
    on delete cascade;

alter table public.workout_sessions
  drop constraint workout_sessions_activity_id_fkey,
  add constraint workout_sessions_owner_activity_id_fkey
    foreign key (user_id, activity_id) references public.activities(user_id, id)
    on delete set null (activity_id);

alter table public.workout_sessions
  drop constraint workout_sessions_plan_id_fkey,
  add constraint workout_sessions_owner_plan_id_fkey
    foreign key (user_id, plan_id) references public.workout_plans(user_id, id)
    on delete set null (plan_id);

alter table public.food_logs
  drop constraint food_logs_food_item_id_fkey,
  add constraint food_logs_owner_food_item_id_fkey
    foreign key (user_id, food_item_id) references public.food_items(user_id, id)
    on delete set null (food_item_id);

alter table public.sync_logs
  drop constraint sync_logs_integration_id_fkey,
  add constraint sync_logs_owner_integration_id_fkey
    foreign key (user_id, integration_id) references public.integrations(user_id, id)
    on delete set null (integration_id);

commit;
