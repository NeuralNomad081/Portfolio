-- Blog posts and privacy-friendly visitor tracking for the portfolio.
-- Admin = the signed-in user whose verified email is the site owner's.

create schema if not exists private;

-- ---------------------------------------------------------------- posts
create table public.posts (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
    title text not null check (length(title) between 1 and 200),
    excerpt text check (length(excerpt) <= 400),
    content text not null default '',
    tags text[] not null default '{}',
    published boolean not null default false,
    published_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index posts_published_idx on public.posts (published, published_at desc);

create or replace function private.touch_post()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at := now();
    if new.published and new.published_at is null then
        new.published_at := now();
    end if;
    return new;
end;
$$;

create trigger posts_touch
before insert or update on public.posts
for each row execute function private.touch_post();

alter table public.posts enable row level security;

create policy "Published posts are public"
on public.posts for select
to anon, authenticated
using (published);

create policy "Owner can read all posts"
on public.posts for select
to authenticated
using ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
       and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

create policy "Owner can create posts"
on public.posts for insert
to authenticated
with check ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
            and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

create policy "Owner can edit posts"
on public.posts for update
to authenticated
using ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
       and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
with check ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
            and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

create policy "Owner can delete posts"
on public.posts for delete
to authenticated
using ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
       and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

-- ---------------------------------------------------------------- visitors
-- No IPs are stored: visitor_id is a random UUID kept in the visitor's browser.
create table public.page_views (
    id bigint generated always as identity primary key,
    path text not null check (length(path) between 1 and 200 and left(path, 1) = '/'),
    visitor_id uuid not null,
    referrer text check (length(referrer) <= 300),
    country text check (country ~ '^[A-Z]{2}$'),
    created_at timestamptz not null default now()
);

create index page_views_visitor_idx on public.page_views (visitor_id);
create index page_views_created_idx on public.page_views (created_at desc);

alter table public.page_views enable row level security;

create policy "Anyone can record a page view"
on public.page_views for insert
to anon, authenticated
with check (created_at > now() - interval '1 minute');

create policy "Owner can read page views"
on public.page_views for select
to authenticated
using ((select auth.jwt() ->> 'email') = 'shashwatp011@gmail.com'
       and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;

-- Public, aggregate-only counters (a single row).
create table public.site_stats (
    id smallint primary key default 1 check (id = 1),
    total_views bigint not null default 0,
    unique_visitors bigint not null default 0
);
insert into public.site_stats (id) values (1);

alter table public.site_stats enable row level security;

create policy "Site stats are public"
on public.site_stats for select
to anon, authenticated
using (true);

grant select on public.site_stats to anon, authenticated;

-- Runs as owner so it can check page_views and bump the counters; lives in the
-- unexposed private schema, so it is not callable through the API.
create or replace function private.bump_site_stats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    first_visit boolean;
begin
    select not exists (
        select 1 from public.page_views
        where visitor_id = new.visitor_id and id <> new.id
    ) into first_visit;

    update public.site_stats
    set total_views = total_views + 1,
        unique_visitors = unique_visitors + (case when first_visit then 1 else 0 end)
    where id = 1;
    return null;
end;
$$;

revoke all on function private.bump_site_stats() from public, anon, authenticated;

create trigger page_views_bump_stats
after insert on public.page_views
for each row execute function private.bump_site_stats();
