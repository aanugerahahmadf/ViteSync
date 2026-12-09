-- Activity tracking (Strava-style). Route is a JSONB array of timestamped
-- points: [{ "latitude": number, "longitude": number, "t": seconds }].
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  type text not null check (
    type in (
      'run', 'trail_run', 'walk', 'hike', 'ride', 'mountain_bike',
      'swim', 'gym', 'hiit', 'yoga', 'rowing', 'other'
    )
  ),
  title text not null check (char_length(trim(title)) > 0),
  notes text,
  started_at timestamptz not null,
  duration_s integer not null check (duration_s >= 0),
  distance_m numeric(12, 1) not null default 0 check (distance_m >= 0),
  elevation_gain_m numeric(8, 1) not null default 0 check (elevation_gain_m >= 0),
  avg_hr integer check (avg_hr between 20 and 260),
  calories integer check (calories >= 0),
  perceived_effort smallint check (perceived_effort between 1 and 10),
  visibility text not null default 'public'
    check (visibility in ('public', 'followers', 'private')),
  route jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.activities enable row level security;
alter table public.activities force row level security;

create index if not exists activities_user_started_idx
  on public.activities (user_id, started_at desc);

create index if not exists activities_visibility_idx
  on public.activities (visibility, started_at desc);

create policy "activities_select_visible"
  on public.activities for select
  to authenticated
  using (
    user_id = public.current_user_id()
    or visibility = 'public'
    or (
      visibility = 'followers'
      and exists (
        select 1 from public.follows f
        where f.follower_id = public.current_user_id()
          and f.following_id = activities.user_id
      )
    )
  );

create policy "activities_insert_own"
  on public.activities for insert
  to authenticated
  with check (user_id = public.current_user_id());

create policy "activities_update_own"
  on public.activities for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "activities_delete_own"
  on public.activities for delete
  to authenticated
  using (user_id = public.current_user_id());

create trigger activities_set_updated_at
  before update on public.activities
  for each row execute function public.set_updated_at();

grant select, insert, update, delete on public.activities to authenticated;
