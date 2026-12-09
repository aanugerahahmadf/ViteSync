-- Timestamped health readings with provenance and context.
-- This supplements the legacy daily health_metrics table so metrics such as
-- glucose and heart rate can be recorded more than once per day.
create table if not exists public.health_readings (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  metric text not null check (
    metric in (
      'weight', 'sleep', 'water', 'resting_hr', 'heart_rate', 'hrv',
      'spo2', 'steps', 'calories', 'active_minutes', 'distance',
      'floors_climbed', 'blood_pressure_systolic',
      'blood_pressure_diastolic', 'blood_glucose', 'body_temperature',
      'respiratory_rate', 'body_fat', 'waist', 'mood', 'stress'
    )
  ),
  value numeric(12, 3) not null,
  unit text not null,
  measured_at timestamptz not null default now(),
  source text not null default 'manual' check (
    source in ('manual', 'apple_health', 'health_connect', 'wearable', 'ble', 'import')
  ),
  context text not null default 'unknown' check (
    context in ('unknown', 'resting', 'during_exercise', 'fasting', 'before_meal', 'after_meal', 'bedtime', 'waking')
  ),
  quality smallint check (quality between 0 and 100),
  device_name text,
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.health_readings enable row level security;
alter table public.health_readings force row level security;

create policy "health_readings_select_own"
  on public.health_readings for select to authenticated
  using (user_id = public.current_user_id());

create policy "health_readings_insert_own"
  on public.health_readings for insert to authenticated
  with check (user_id = public.current_user_id());

create policy "health_readings_update_own"
  on public.health_readings for update to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "health_readings_delete_own"
  on public.health_readings for delete to authenticated
  using (user_id = public.current_user_id());

create index if not exists health_readings_user_metric_time_idx
  on public.health_readings (user_id, metric, measured_at desc);

grant select, insert, update, delete on public.health_readings to authenticated;
