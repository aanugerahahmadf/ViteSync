-- pgTAP: schema and row level security isolation.
-- Run with: npx supabase test db
begin;
select plan(13);

select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'activities', 'activities table exists');
select has_table('public', 'health_metrics', 'health_metrics table exists');
select has_table('public', 'goals', 'goals table exists');
select has_table('public', 'posts', 'posts table exists');
select has_table('public', 'exercises', 'exercises table exists');

select has_function('public', 'current_user_id', 'current_user_id helper exists');

-- Seed two users as service role.
insert into public.profiles (id, full_name) values
  ('user_test_a', 'User A'),
  ('user_test_b', 'User B');

insert into public.activities (user_id, type, title, started_at, duration_s, distance_m, visibility)
values
  ('user_test_a', 'run', 'A private run', now(), 600, 1000, 'private'),
  ('user_test_b', 'run', 'B private run', now(), 600, 1000, 'private');

-- Act as user A.
set local role authenticated;
set local request.jwt.claims = '{"sub":"user_test_a"}';

select is(
  (select count(*) from public.profiles),
  1::bigint,
  'user A only sees their own profile'
);

select is(
  (select count(*) from public.activities),
  1::bigint,
  'user A only sees their own activities'
);

select is(
  (select title from public.activities limit 1),
  'A private run',
  'user A sees their own activity title'
);

select is(
  (select count(*) from public.activities where user_id = 'user_test_b'),
  0::bigint,
  'user A cannot read user B rows even when filtering by user_id'
);

-- Act as user B.
set local request.jwt.claims = '{"sub":"user_test_b"}';

select is(
  (select count(*) from public.profiles),
  1::bigint,
  'user B only sees their own profile'
);

select is(
  (select count(*) from public.activities),
  1::bigint,
  'user B only sees their own activities'
);

select * from finish();
rollback;
