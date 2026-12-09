-- User profile. `id` is the Clerk subject, not a Supabase auth uuid.
create table if not exists public.profiles (
  id text primary key,
  email text unique,
  username text unique,
  full_name text,
  first_name text,
  mid_name text,
  last_name text,
  display_name text,
  avatar_url text,
  avatar text not null default 'avatar.png',
  whatsapp text,
  whatsapp_verified_at timestamptz,
  birthdate date,
  birth_date date,
  birth_place text,
  sex text check (sex in ('male', 'female', 'other')),
  gender text,
  religion text,
  marital_status text,
  mother_name text,
  occupation text,
  income_range text,
  source_of_funds text,
  country text,
  address text,
  province_id bigint,
  city_id bigint,
  district_id bigint,
  village_id bigint,
  province_name text,
  city_name text,
  district_name text,
  village_name text,
  postal_code text,
  height_cm numeric(5, 1) check (height_cm between 80 and 250),
  weight_kg numeric(5, 1) check (weight_kg between 25 and 350),
  activity_level text check (
    activity_level in ('sedentary', 'light', 'moderate', 'active', 'extreme')
  ),
  goal text check (goal in ('lose', 'maintain', 'gain', 'endurance')),
  locale text not null default 'id' check (locale in ('id', 'en')),
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  onboarding_completed boolean not null default false,
  profile_completed boolean not null default false,
  bio text check (char_length(bio) <= 500),
  completion_percent smallint not null default 0
    check (completion_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Complete application profile data, matching the mobile CompleteProfileScreen.';
comment on column public.profiles.full_name is
  'Display name assembled from first_name, mid_name, and last_name by the profile client/API.';
comment on column public.profiles.avatar_url is
  'Uploaded profile avatar URL or storage path.';

create index if not exists profiles_completion_idx
  on public.profiles (profile_completed, updated_at desc);

-- Keep the profile state in sync with the CompleteProfileScreen. The
-- first/mid/last name fields are the source of truth; full_name is rebuilt
-- whenever at least one of those fields is submitted.
create or replace function public.sync_profile_completion()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  completed_fields integer := 0;
begin
  if new.first_name is not null
     or new.mid_name is not null
     or new.last_name is not null then
    new.full_name := nullif(
      trim(
        concat_ws(
          ' ',
          nullif(trim(new.first_name), ''),
          nullif(trim(new.mid_name), ''),
          nullif(trim(new.last_name), '')
        )
      ),
      ''
    );
  end if;

  completed_fields :=
    (case when nullif(trim(new.first_name), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.mid_name), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.last_name), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.whatsapp), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.gender), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.address), '') is not null then 1 else 0 end)
    + (case when nullif(trim(new.occupation), '') is not null then 1 else 0 end);

  new.completion_percent := (completed_fields * 100) / 7;
  new.profile_completed := completed_fields = 7;
  return new;
end;
$$;

drop trigger if exists profiles_sync_completion on public.profiles;
create trigger profiles_sync_completion
  before insert or update on public.profiles
  for each row execute function public.sync_profile_completion();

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
