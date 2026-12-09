-- Structured health records beyond one-value daily metrics.
create table if not exists public.sleep_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id() references public.profiles(id) on delete cascade,
  sleep_date date not null,
  started_at timestamptz,
  ended_at timestamptz,
  duration_minutes integer not null check (duration_minutes between 0 and 1440),
  score smallint check (score between 0 and 100),
  awake_minutes integer check (awake_minutes >= 0),
  light_minutes integer check (light_minutes >= 0),
  deep_minutes integer check (deep_minutes >= 0),
  rem_minutes integer check (rem_minutes >= 0),
  source text not null default 'manual',
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, sleep_date)
);

create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id() references public.profiles(id) on delete cascade,
  measured_on date not null default current_date,
  weight_kg numeric(6,2) check (weight_kg > 0),
  body_fat_percent numeric(5,2) check (body_fat_percent between 1 and 80),
  waist_cm numeric(6,2) check (waist_cm > 0),
  resting_hr integer check (resting_hr between 20 and 220),
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, measured_on)
);

create table if not exists public.mood_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id() references public.profiles(id) on delete cascade,
  checked_on date not null default current_date,
  mood smallint not null check (mood between 1 and 5),
  energy smallint not null check (energy between 1 and 5),
  stress smallint not null check (stress between 1 and 5),
  tags text[] not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, checked_on)
);

alter table public.sleep_sessions enable row level security;
alter table public.sleep_sessions force row level security;
alter table public.body_measurements enable row level security;
alter table public.body_measurements force row level security;
alter table public.mood_checkins enable row level security;
alter table public.mood_checkins force row level security;

create policy "sleep_own" on public.sleep_sessions for all to authenticated
  using (user_id = public.current_user_id()) with check (user_id = public.current_user_id());
create policy "body_own" on public.body_measurements for all to authenticated
  using (user_id = public.current_user_id()) with check (user_id = public.current_user_id());
create policy "mood_own" on public.mood_checkins for all to authenticated
  using (user_id = public.current_user_id()) with check (user_id = public.current_user_id());

create index if not exists sleep_user_date_idx on public.sleep_sessions(user_id, sleep_date desc);
create index if not exists body_user_date_idx on public.body_measurements(user_id, measured_on desc);
create index if not exists mood_user_date_idx on public.mood_checkins(user_id, checked_on desc);

grant select, insert, update, delete on public.sleep_sessions, public.body_measurements, public.mood_checkins to authenticated;
