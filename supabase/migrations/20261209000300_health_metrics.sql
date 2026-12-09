-- Daily health metrics (weight, sleep, water, resting HR, HRV, SpO2, steps).
create table if not exists public.health_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  metric text not null check (
    metric in (
      'weight', 'sleep', 'water', 'resting_hr', 'hrv', 'spo2',
      'steps', 'calories', 'blood_pressure_systolic',
      'blood_pressure_diastolic'
    )
  ),
  value numeric(12, 2) not null,
  unit text not null,
  recorded_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, metric, recorded_on)
);

alter table public.health_metrics enable row level security;
alter table public.health_metrics force row level security;

create index if not exists health_metrics_user_date_idx
  on public.health_metrics (user_id, recorded_on desc);

create policy "health_metrics_select_own"
  on public.health_metrics for select
  to authenticated
  using (user_id = public.current_user_id());

create policy "health_metrics_insert_own"
  on public.health_metrics for insert
  to authenticated
  with check (user_id = public.current_user_id());

create policy "health_metrics_update_own"
  on public.health_metrics for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "health_metrics_delete_own"
  on public.health_metrics for delete
  to authenticated
  using (user_id = public.current_user_id());

grant select, insert, update, delete on public.health_metrics to authenticated;
