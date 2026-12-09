-- Gym: exercise catalog (seeded) and logged workout sessions.
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_id text not null,
  muscle_group text not null check (
    muscle_group in (
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs',
      'glutes', 'core', 'cardio', 'full_body'
    )
  ),
  equipment text not null check (
    equipment in ('barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'band', 'other')
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete set null,
  set_index integer not null check (set_index > 0),
  reps integer check (reps >= 0),
  weight_kg numeric(7, 2) check (weight_kg >= 0),
  rpe numeric(3, 1) check (rpe between 1 and 10),
  created_at timestamptz not null default now(),
  unique (session_id, set_index)
);

alter table public.exercises enable row level security;
alter table public.exercises force row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_sessions force row level security;
alter table public.workout_sets enable row level security;
alter table public.workout_sets force row level security;

create index if not exists exercises_muscle_idx on public.exercises (muscle_group);
create index if not exists workout_sessions_user_idx
  on public.workout_sessions (user_id, started_at desc);
create index if not exists workout_sets_session_idx
  on public.workout_sets (session_id, set_index);

create policy "exercises_read_all"
  on public.exercises for select
  to authenticated
  using (true);

create policy "sessions_select_own"
  on public.workout_sessions for select
  to authenticated
  using (user_id = public.current_user_id());

create policy "sessions_insert_own"
  on public.workout_sessions for insert
  to authenticated
  with check (user_id = public.current_user_id());

create policy "sessions_update_own"
  on public.workout_sessions for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "sessions_delete_own"
  on public.workout_sessions for delete
  to authenticated
  using (user_id = public.current_user_id());

create policy "sets_select_own"
  on public.workout_sets for select
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_sets.session_id
        and s.user_id = public.current_user_id()
    )
  );

create policy "sets_write_own"
  on public.workout_sets for insert
  to authenticated
  with check (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_sets.session_id
        and s.user_id = public.current_user_id()
    )
  );

create policy "sets_update_own"
  on public.workout_sets for update
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_sets.session_id
        and s.user_id = public.current_user_id()
    )
  );

create policy "sets_delete_own"
  on public.workout_sets for delete
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_sets.session_id
        and s.user_id = public.current_user_id()
    )
  );

grant select on public.exercises to authenticated;
grant select, insert, update, delete on public.workout_sessions to authenticated;
grant select, insert, update, delete on public.workout_sets to authenticated;
