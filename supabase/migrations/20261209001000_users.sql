-- Canonical application user/account record.
--
-- The application uses Clerk as its identity provider. Therefore `id` is the
-- verified Clerk subject from the JWT `sub` claim, not auth.users.id.
-- Authentication credentials remain owned by Clerk; this table stores only
-- application data and account preferences.
create table if not exists public.users (
  id text primary key,
  clerk_id text unique,

  -- Identity and contact details. Email/phone are copied from verified JWT
  -- claims when available and must not be treated as authentication secrets.
  email text unique
    check (email is null or (length(email) between 3 and 320 and position('@' in email) > 1)),
  email_verified_at timestamptz,
  phone text unique
    check (phone is null or length(phone) between 7 and 32),
  phone_verified_at timestamptz,
  username text unique
    check (
      username is null
      or (length(username) between 3 and 32 and username ~ '^[a-zA-Z0-9_]+$')
    ),
  first_name text check (first_name is null or length(trim(first_name)) between 1 and 100),
  mid_name text check (mid_name is null or length(trim(mid_name)) between 1 and 100),
  last_name text check (last_name is null or length(trim(last_name)) between 1 and 100),
  -- Always derived from the name parts; clients cannot write an inconsistent
  -- full name directly.
  full_name text generated always as (
    nullif(
      trim(
        coalesce(nullif(trim(first_name), '') || ' ', '')
        || coalesce(nullif(trim(mid_name), '') || ' ', '')
        || coalesce(nullif(trim(last_name), ''), '')
      ),
      ''
    )
  ) stored,
  -- Optional nickname / public name. If null, the app can display full_name.
  display_name text check (display_name is null or length(trim(display_name)) between 1 and 150),
  avatar text not null default 'avatar.png'
    check (length(trim(avatar)) between 1 and 2048),
  avatar_url text check (avatar_url is null or length(avatar_url) <= 2048),

  -- Account lifecycle and authorization.
  balance numeric(15, 2) not null default 0 check (balance >= 0),
  role text not null default 'user'
    check (role in ('user', 'coach', 'nutritionist', 'admin')),
  status text not null default 'active'
    check (status in ('pending', 'active', 'suspended', 'deactivated', 'deleted')),
  is_verified boolean not null default false,
  is_public boolean not null default true,
  searchable boolean not null default true,

  -- Personalization used throughout the mobile application.
  locale text not null default 'id' check (locale in ('id', 'en')),
  timezone text not null default 'Asia/Jakarta'
    check (length(timezone) between 1 and 100),
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  onboarding_completed boolean not null default false,
  onboarding_completed_at timestamptz,

  -- Optional demographic data. Sensitive health records belong in the
  -- dedicated health tables, not in this account row.
  birthdate date check (birthdate is null or birthdate <= current_date),
  sex text check (sex is null or sex in ('male', 'female', 'other', 'prefer_not_to_say')),
  gender text check (gender is null or length(trim(gender)) <= 50),
  birth_place text check (birth_place is null or length(trim(birth_place)) <= 150),
  religion text check (religion is null or length(trim(religion)) <= 100),
  marital_status text check (marital_status is null or length(trim(marital_status)) <= 50),
  mother_name text check (mother_name is null or length(trim(mother_name)) <= 200),
  occupation text check (occupation is null or length(trim(occupation)) <= 150),
  income_range text check (income_range is null or length(trim(income_range)) <= 100),
  source_of_funds text check (source_of_funds is null or length(trim(source_of_funds)) <= 150),

  -- Contact and primary address snapshot.
  whatsapp text check (whatsapp is null or length(trim(whatsapp)) between 7 and 32),
  whatsapp_verified_at timestamptz,
  address text check (address is null or length(address) <= 2000),
  country text check (country is null or length(trim(country)) <= 100),
  province_id bigint,
  city_id bigint,
  district_id bigint,
  village_id bigint,
  province_name text check (province_name is null or length(trim(province_name)) <= 150),
  city_name text check (city_name is null or length(trim(city_name)) <= 150),
  district_name text check (district_name is null or length(trim(district_name)) <= 150),
  village_name text check (village_name is null or length(trim(village_name)) <= 150),
  postal_code text check (postal_code is null or length(trim(postal_code)) <= 20),
  latitude numeric(10, 8) check (latitude between -90 and 90),
  longitude numeric(11, 8) check (longitude between -180 and 180),

  -- Complete-profile state follows the same required fields as the Laravel
  -- User::isProfileComplete() implementation. It is always recalculated by
  -- PostgreSQL and cannot become inconsistent with the profile data.
  profile_completed boolean generated always as (
    nullif(trim(first_name), '') is not null
    and nullif(trim(mid_name), '') is not null
    and nullif(trim(last_name), '') is not null
    and nullif(trim(whatsapp), '') is not null
    and nullif(trim(gender), '') is not null
    and nullif(trim(address), '') is not null
    and nullif(trim(occupation), '') is not null
  ) stored,
  -- Wedding/event preferences from the existing web application.
  budget numeric(15, 2) check (budget is null or budget >= 0),
  wedding_date date,
  theme_preference text check (theme_preference is null or length(theme_preference) <= 100),
  color_preference text check (color_preference is null or length(color_preference) <= 100),
  font_preference text check (font_preference is null or length(font_preference) <= 100),
  event_concept text check (event_concept is null or length(event_concept) <= 500),
  dream_venue text check (dream_venue is null or length(dream_venue) <= 500),

  -- Notification and privacy controls are kept as JSONB so new mobile
  -- settings can be added without a migration for every toggle.
  notification_preferences jsonb not null default '{
    "push": true,
    "email": true,
    "social": true,
    "workout_reminders": true,
    "health_reminders": true,
    "marketing": false
  }'::jsonb check (jsonb_typeof(notification_preferences) = 'object'),
  privacy_settings jsonb not null default '{
    "profile_visible": true,
    "activities_visible": true,
    "health_data_visible": false
  }'::jsonb check (jsonb_typeof(privacy_settings) = 'object'),

  -- Authentication providers and login audit information.
  social_id text,
  social_type text check (social_type is null or length(social_type) <= 50),
  ip_address inet,
  login_city text check (login_city is null or length(login_city) <= 150),
  login_region text check (login_region is null or length(login_region) <= 150),
  login_country text check (login_country is null or length(login_country) <= 150),
  email_verification_token text,
  active_status boolean not null default false,
  dark_mode boolean not null default false,
  messenger_color text check (messenger_color is null or length(messenger_color) <= 50),

  -- Device security / application lock. PIN values must be hashes only.
  app_lock_fingerprint_enabled boolean not null default false,
  app_lock_face_enabled boolean not null default false,
  app_lock_pin_enabled boolean not null default false,
  app_lock_pin_hash text,
  app_lock_face_enrolled boolean not null default false,
  app_lock_face_reference text,
  app_lock_face_enrolled_at timestamptz,
  app_lock_last_unlock_at timestamptz,
  two_factor_enabled boolean not null default false,
  two_factor_type text not null default 'none',
  two_factor_sent_at timestamptz,
  two_factor_expires_at timestamptz,
  two_factor_confirmed_at timestamptz,

  -- Legal consent and account activity audit fields.
  terms_accepted_at timestamptz,
  privacy_policy_accepted_at timestamptz,
  marketing_consent_at timestamptz,
  last_sign_in_at timestamptz,
  last_seen_at timestamptz,
  deleted_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  check (deleted_at is null or status = 'deleted'),
  check (onboarding_completed_at is null or onboarding_completed),
  check (marketing_consent_at is null or marketing_consent_at >= created_at)
);

comment on table public.users is
  'Application account data keyed by the Clerk JWT sub claim. Authentication is managed by Clerk.';
comment on column public.users.id is
  'Clerk subject (JWT sub), used consistently as the application user ID.';
comment on column public.users.metadata is
  'Non-sensitive application metadata only. Never store passwords, tokens, or authentication secrets.';

create index if not exists users_status_idx
  on public.users (status)
  where status in ('pending', 'active');

create index if not exists users_last_seen_idx
  on public.users (last_seen_at desc nulls last);

create index if not exists users_public_search_idx
  on public.users (username, display_name)
  where is_public and searchable and status = 'active';

alter table public.users enable row level security;
alter table public.users force row level security;

create policy "users_select_own"
  on public.users for select
  to authenticated
  using (id = public.current_user_id());

create policy "users_insert_own"
  on public.users for insert
  to authenticated
  with check (id = public.current_user_id());

create policy "users_update_own"
  on public.users for update
  to authenticated
  using (id = public.current_user_id())
  with check (id = public.current_user_id());

create policy "users_delete_own"
  on public.users for delete
  to authenticated
  using (id = public.current_user_id());

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- A client must never be able to promote itself to coach/admin or change
-- server-managed verification state, even though it can update its own row.
create or replace function public.protect_user_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.role = old.role;
  new.is_verified = old.is_verified;
  return new;
end;
$$;

create trigger users_protect_privileged_fields
  before update on public.users
  for each row execute function public.protect_user_privileged_fields();

grant select, insert, update, delete on public.users to authenticated;

-- Create the account row automatically when the app creates a profile.
-- This keeps existing onboarding flows working while Clerk remains the
-- source of truth for authentication.
create or replace function public.provision_current_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (
    id,
    clerk_id,
    email,
    first_name,
    mid_name,
    last_name,
    avatar_url
  )
  values (
    new.id,
    new.id,
    nullif(auth.jwt() ->> 'email', ''),
    nullif(auth.jwt() ->> 'first_name', ''),
    coalesce(
      nullif(auth.jwt() ->> 'mid_name', ''),
      nullif(auth.jwt() ->> 'middle_name', '')
    ),
    nullif(auth.jwt() ->> 'last_name', ''),
    nullif(auth.jwt() ->> 'picture', '')
  )
  on conflict (id) do update set
    clerk_id = coalesce(excluded.clerk_id, public.users.clerk_id),
    email = coalesce(excluded.email, public.users.email),
    first_name = coalesce(excluded.first_name, public.users.first_name),
    mid_name = coalesce(excluded.mid_name, public.users.mid_name),
    last_name = coalesce(excluded.last_name, public.users.last_name),
    avatar_url = coalesce(excluded.avatar_url, public.users.avatar_url);

  return new;
end;
$$;

drop trigger if exists profiles_provision_user on public.profiles;
create trigger profiles_provision_user
  after insert on public.profiles
  for each row execute function public.provision_current_user();

revoke all on function public.provision_current_user() from public;
