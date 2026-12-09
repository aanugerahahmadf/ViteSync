-- Connected devices and in-app notifications.
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('watch', 'band', 'phone', 'scale', 'other')),
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  kind text not null,
  title_key text not null,
  body_key text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.devices enable row level security;
alter table public.devices force row level security;
alter table public.notifications enable row level security;
alter table public.notifications force row level security;

create policy "devices_all_own"
  on public.devices for all
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "notifications_select_own"
  on public.notifications for select
  to authenticated
  using (user_id = public.current_user_id());

create policy "notifications_update_own"
  on public.notifications for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "notifications_delete_own"
  on public.notifications for delete
  to authenticated
  using (user_id = public.current_user_id());

grant select, insert, update, delete on public.devices to authenticated;
grant select, update, delete on public.notifications to authenticated;
