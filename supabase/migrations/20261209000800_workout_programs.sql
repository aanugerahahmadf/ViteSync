-- Detailed gym/home-workout catalog and reusable plans.
alter table public.exercises
  add column if not exists description_en text not null default '',
  add column if not exists description_id text not null default '',
  add column if not exists primary_muscles text[] not null default '{}',
  add column if not exists level text not null default 'beginner'
    check (level in ('beginner', 'intermediate', 'advanced')),
  add column if not exists movement_pattern text not null default 'other',
  add column if not exists location text not null default 'gym'
    check (location in ('gym', 'home', 'outdoor', 'any')),
  add column if not exists instructions jsonb not null default '[]',
  add column if not exists safety_notes text not null default '';

create table if not exists public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  owner_user_id text references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null default '',
  goal text not null default 'general_fitness',
  level text not null default 'beginner'
    check (level in ('beginner', 'intermediate', 'advanced')),
  duration_minutes integer not null default 30 check (duration_minutes between 5 and 180),
  equipment text[] not null default '{}',
  location text not null default 'home' check (location in ('home', 'gym', 'outdoor', 'any')),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workout_template_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  position integer not null check (position > 0),
  sets integer not null default 3 check (sets between 1 and 20),
  reps integer check (reps between 1 and 100),
  work_seconds integer check (work_seconds between 5 and 3600),
  rest_seconds integer not null default 60 check (rest_seconds between 0 and 900),
  notes text not null default '',
  unique (template_id, position)
);

create table if not exists public.workout_favorites (
  user_id text not null default public.current_user_id() references public.profiles(id) on delete cascade,
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, template_id)
);

alter table public.workout_templates enable row level security;
alter table public.workout_templates force row level security;
alter table public.workout_template_exercises enable row level security;
alter table public.workout_template_exercises force row level security;
alter table public.workout_favorites enable row level security;
alter table public.workout_favorites force row level security;

create policy "templates_select_public_or_own" on public.workout_templates
  for select to authenticated using (is_public or owner_user_id = public.current_user_id());
create policy "templates_insert_own" on public.workout_templates
  for insert to authenticated with check (owner_user_id = public.current_user_id());
create policy "templates_update_own" on public.workout_templates
  for update to authenticated using (owner_user_id = public.current_user_id())
  with check (owner_user_id = public.current_user_id());
create policy "templates_delete_own" on public.workout_templates
  for delete to authenticated using (owner_user_id = public.current_user_id());

create policy "template_exercises_select_visible" on public.workout_template_exercises
  for select to authenticated using (exists (
    select 1 from public.workout_templates t
    where t.id = template_id and (t.is_public or t.owner_user_id = public.current_user_id())
  ));
create policy "template_exercises_write_own" on public.workout_template_exercises
  for all to authenticated using (exists (
    select 1 from public.workout_templates t
    where t.id = template_id and t.owner_user_id = public.current_user_id()
  )) with check (exists (
    select 1 from public.workout_templates t
    where t.id = template_id and t.owner_user_id = public.current_user_id()
  ));

create policy "favorites_own" on public.workout_favorites
  for all to authenticated using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create index if not exists workout_templates_filter_idx
  on public.workout_templates (location, level, duration_minutes);
create index if not exists workout_template_exercises_template_idx
  on public.workout_template_exercises (template_id, position);

grant select on public.workout_templates, public.workout_template_exercises to authenticated;
grant insert, update, delete on public.workout_templates, public.workout_template_exercises, public.workout_favorites to authenticated;
grant select on public.workout_favorites to authenticated;
