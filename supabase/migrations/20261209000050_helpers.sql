-- Shared helpers for the ViteSync schema.
-- Clerk is the only identity provider, so the verified subject is read from the
-- JWT `sub` claim configured by Supabase Third-Party Auth.

create or replace function public.current_user_id()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() ->> 'sub', '');
$$;

comment on function public.current_user_id() is
  'Clerk subject (sub claim) of the current request. Null when unauthenticated.';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
