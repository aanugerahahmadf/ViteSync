-- Goals: weekly distance, daily steps, weekly sessions.
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('weekly_distance', 'daily_steps', 'weekly_sessions')),
  target numeric(12, 2) not null check (target > 0),
  period text not null default 'weekly' check (period in ('daily', 'weekly', 'monthly')),
  created_at timestamptz not null default now()
);

alter table public.goals enable row level security;
alter table public.goals force row level security;

create policy "goals_select_own"
  on public.goals for select
  to authenticated
  using (user_id = public.current_user_id());

create policy "goals_insert_own"
  on public.goals for insert
  to authenticated
  with check (user_id = public.current_user_id());

create policy "goals_update_own"
  on public.goals for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "goals_delete_own"
  on public.goals for delete
  to authenticated
  using (user_id = public.current_user_id());

grant select, insert, update, delete on public.goals to authenticated;
