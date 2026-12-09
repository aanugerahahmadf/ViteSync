-- User-reported symptoms and safety triage events.
create table if not exists public.health_symptom_events (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  symptom_code text not null,
  severity smallint not null check (severity between 1 and 10),
  started_at timestamptz not null default now(),
  resolved_at timestamptz,
  notes text not null default '',
  triage_level text not null check (triage_level in ('self_care', 'contact_clinician', 'urgent', 'emergency')),
  created_at timestamptz not null default now()
);

alter table public.health_symptom_events enable row level security;
alter table public.health_symptom_events force row level security;

create policy "health_symptoms_select_own"
  on public.health_symptom_events for select to authenticated
  using (user_id = public.current_user_id());

create policy "health_symptoms_insert_own"
  on public.health_symptom_events for insert to authenticated
  with check (user_id = public.current_user_id());

create policy "health_symptoms_update_own"
  on public.health_symptom_events for update to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "health_symptoms_delete_own"
  on public.health_symptom_events for delete to authenticated
  using (user_id = public.current_user_id());

create index if not exists health_symptoms_user_started_idx
  on public.health_symptom_events (user_id, started_at desc);

grant select, insert, update, delete on public.health_symptom_events to authenticated;
