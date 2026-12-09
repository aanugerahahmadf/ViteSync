-- Community feed: posts, comments and kudos.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  activity_id uuid references public.activities (id) on delete set null,
  body text not null check (char_length(trim(body)) > 0 and char_length(body) <= 1000),
  visibility text not null default 'public'
    check (visibility in ('public', 'followers', 'private')),
  created_at timestamptz not null default now()
);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0 and char_length(body) <= 500),
  created_at timestamptz not null default now()
);

create table if not exists public.post_kudos (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id text not null default public.current_user_id()
    references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.posts enable row level security;
alter table public.posts force row level security;
alter table public.post_comments enable row level security;
alter table public.post_comments force row level security;
alter table public.post_kudos enable row level security;
alter table public.post_kudos force row level security;

create or replace function public.can_view_post(target_post uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.posts p
    where p.id = target_post
      and (
        p.user_id = public.current_user_id()
        or p.visibility = 'public'
        or (
          p.visibility = 'followers'
          and exists (
            select 1 from public.follows f
            where f.follower_id = public.current_user_id()
              and f.following_id = p.user_id
          )
        )
      )
  );
$$;

create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists posts_user_idx on public.posts (user_id, created_at desc);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);
create index if not exists post_kudos_post_idx on public.post_kudos (post_id);

create policy "posts_select_visible"
  on public.posts for select
  to authenticated
  using (
    user_id = public.current_user_id()
    or visibility = 'public'
    or (
      visibility = 'followers'
      and exists (
        select 1 from public.follows f
        where f.follower_id = public.current_user_id()
          and f.following_id = posts.user_id
      )
    )
  );

create policy "posts_insert_own"
  on public.posts for insert
  to authenticated
  with check (user_id = public.current_user_id());

create policy "posts_update_own"
  on public.posts for update
  to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy "posts_delete_own"
  on public.posts for delete
  to authenticated
  using (user_id = public.current_user_id());

create policy "comments_select_visible"
  on public.post_comments for select
  to authenticated
  using (public.can_view_post(post_id));

create policy "comments_insert_own"
  on public.post_comments for insert
  to authenticated
  with check (user_id = public.current_user_id() and public.can_view_post(post_id));

create policy "comments_delete_own"
  on public.post_comments for delete
  to authenticated
  using (user_id = public.current_user_id());

create policy "kudos_select_visible"
  on public.post_kudos for select
  to authenticated
  using (public.can_view_post(post_id));

create policy "kudos_insert_own"
  on public.post_kudos for insert
  to authenticated
  with check (user_id = public.current_user_id() and public.can_view_post(post_id));

create policy "kudos_delete_own"
  on public.post_kudos for delete
  to authenticated
  using (user_id = public.current_user_id());

grant select, insert, update, delete on public.posts to authenticated;
grant select, insert, delete on public.post_comments to authenticated;
grant select, insert, delete on public.post_kudos to authenticated;
