-- Lock down everything the publishable (browser) key could write to.
--
-- Before: anyone with the publishable key could call public.chat_consume() directly and
-- fill the monthly chat budget in a handful of calls, and could insert page_views rows
-- directly, skipping /api/track's checks. Both now require the secret key, which only the
-- Next.js server holds (SUPABASE_SECRET_KEY). Reads of public aggregates are unchanged.

-- ---------------------------------------------------------------- chat budget
revoke execute on function public.chat_consume(text, bigint, integer, integer, bigint, bigint)
    from public, anon, authenticated;
grant execute on function public.chat_consume(text, bigint, integer, integer, bigint, bigint)
    to service_role;

-- ---------------------------------------------------------------- page views
drop policy if exists "Anyone can record a page view" on public.page_views;
revoke insert on public.page_views from anon, authenticated;
grant insert on public.page_views to service_role;
grant select on public.site_stats to service_role;

-- ---------------------------------------------------------------- generic rate limiter
-- Fixed-window counter used by /api/track (per hashed IP). Shares the private counters
-- table with chat_consume; buckets are namespaced by the caller.
create or replace function public.rate_hit(
    p_bucket         text,
    p_limit          integer,
    p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_now    timestamptz := now();
    v_window bigint;
    v_key    text;
    v_value  bigint;
begin
    if p_bucket is null or length(p_bucket) = 0 or length(p_bucket) > 200 then
        raise exception 'invalid bucket';
    end if;
    if p_limit is null or p_limit < 1 or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 2678400 then
        raise exception 'invalid limit';
    end if;

    v_window := floor(extract(epoch from v_now) / p_window_seconds)::bigint;
    v_key := 'r:' || p_bucket || ':' || p_window_seconds || ':' || v_window;

    insert into private.chat_counters (bucket, value, expires_at)
    values (v_key, 1, v_now + make_interval(secs => p_window_seconds * 2))
    on conflict (bucket) do update
        set value = private.chat_counters.value + 1
    returning value into v_value;

    if random() < 0.02 then
        delete from private.chat_counters where expires_at < v_now;
    end if;

    return v_value <= p_limit;
end;
$$;

revoke all on function public.rate_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_hit(text, integer, integer) to service_role;
