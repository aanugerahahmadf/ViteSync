-- Social graph. Needed by activity visibility policies, so it is created
-- before `activities`.
create table if not exists public.follows (
  follower_id text not null references public.profiles (id) on delete cascade,
  following_id text not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

alter table public.follows enable row level security;
alter table public.follows force row level security;

create policy "follows_select_involved"
  on public.follows for select
  to authenticated
  using (
    follower_id = public.current_user_id()
    or following_id = public.current_user_id()
  );

create policy "follows_insert_own"
  on public.follows for insert
  to authenticated
  with check (follower_id = public.current_user_id());

create policy "follows_delete_own"
  on public.follows for delete
  to authenticated
  using (follower_id = public.current_user_id());

create index if not exists follows_following_idx on public.follows (following_id);

grant select, insert, delete on public.follows to authenticated;
