-- User profile. `id` is the Clerk subject, not a Supabase auth uuid.
create table if not exists public.profiles (
  id text primary key,
  username text unique,
  full_name text,
  avatar_url text,
  birthdate date,
  sex text check (sex in ('male', 'female', 'other')),
  height_cm numeric(5, 1) check (height_cm between 80 and 250),
  weight_kg numeric(5, 1) check (weight_kg between 25 and 350),
  activity_level text check (
    activity_level in ('sedentary', 'light', 'moderate', 'active', 'extreme')
  ),
  goal text check (goal in ('lose', 'maintain', 'gain', 'endurance')),
  locale text not null default 'id' check (locale in ('id', 'en')),
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  onboarding_completed boolean not null default false,
  bio text check (char_length(bio) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = public.current_user_id());

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (id = public.current_user_id());

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = public.current_user_id())
  with check (id = public.current_user_id());

create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using (id = public.current_user_id());

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.profiles to authenticated;
