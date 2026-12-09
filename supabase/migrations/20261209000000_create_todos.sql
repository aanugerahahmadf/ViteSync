-- Run this in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Project: https://cffzjilwuupjwxxrwloq.supabase.co

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  created_at timestamptz not null default now()
);

-- Row level security: every row belongs to the user who created it.
alter table public.todos enable row level security;

create policy "Users read their own todos"
  on public.todos for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert their own todos"
  on public.todos for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own todos"
  on public.todos for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own todos"
  on public.todos for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- RLS policies filter rows; they do not grant table access.
create index if not exists todos_user_id_created_at_idx
  on public.todos (user_id, created_at desc);

grant select, insert, update, delete on public.todos to authenticated;
