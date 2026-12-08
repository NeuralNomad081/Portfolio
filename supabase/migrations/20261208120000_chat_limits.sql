-- Chatbot rate limits and spend caps.
--
-- The /api/chat route calls public.chat_consume() before every Gemini request. It
-- atomically checks and bumps four counters:
--   * per-visitor requests this minute
--   * per-visitor requests today (UTC)
--   * global worst-case spend today (micro-dollars)
--   * global worst-case spend this month (micro-dollars)
-- A rejected request consumes nothing.
--
-- Security model: the function is callable with the publishable key, so a caller could
-- invoke it directly with made-up arguments. That can only *burn* quota (the same as
-- spamming the route), never let anyone spend money: Gemini is only ever called from
-- the server route, which always passes its own limits and a worst-case cost. There is
-- deliberately no "refund" function, since that would let anyone erase recorded spend.

create table if not exists private.chat_counters (
    bucket     text primary key,
    value      bigint not null default 0,
    expires_at timestamptz not null
);

create index if not exists chat_counters_expires_at_idx on private.chat_counters (expires_at);

alter table private.chat_counters enable row level security;
revoke all on private.chat_counters from public, anon, authenticated;

create or replace function public.chat_consume(
    p_visitor              text,
    p_cost_micros          bigint,
    p_visitor_per_minute   integer,
    p_visitor_per_day      integer,
    p_day_budget_micros    bigint,
    p_month_budget_micros  bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_now        timestamptz := now();
    v_utc        timestamp   := v_now at time zone 'utc';
    v_minute_key text;
    v_day_key    text;
    v_gday_key   text;
    v_gmonth_key text;
    v_minute     bigint;
    v_day        bigint;
    v_gday       bigint;
    v_gmonth     bigint;
    v_to_midnight integer := ceil(extract(epoch from (date_trunc('day', v_utc) + interval '1 day' - v_utc)))::integer;
begin
    if p_visitor is null or length(p_visitor) = 0 or length(p_visitor) > 128 then
        raise exception 'invalid visitor';
    end if;
    if p_cost_micros is null or p_cost_micros < 0 or p_cost_micros > 1000000 then
        raise exception 'invalid cost';
    end if;

    v_minute_key := 'v:' || p_visitor || ':m:' || to_char(v_utc, 'YYYYMMDDHH24MI');
    v_day_key    := 'v:' || p_visitor || ':d:' || to_char(v_utc, 'YYYYMMDD');
    v_gday_key   := 'g:d:' || to_char(v_utc, 'YYYYMMDD');
    v_gmonth_key := 'g:m:' || to_char(v_utc, 'YYYYMM');

    insert into private.chat_counters (bucket, expires_at) values
        (v_minute_key, v_now + interval '2 minutes'),
        (v_day_key,    v_now + interval '2 days'),
        (v_gday_key,   v_now + interval '2 days'),
        (v_gmonth_key, v_now + interval '40 days')
    on conflict (bucket) do nothing;

    -- Lock the rows in a fixed order so concurrent requests can't deadlock or race.
    perform 1 from private.chat_counters
     where bucket in (v_minute_key, v_day_key, v_gday_key, v_gmonth_key)
     order by bucket
       for update;

    select value into v_minute from private.chat_counters where bucket = v_minute_key;
    select value into v_day    from private.chat_counters where bucket = v_day_key;
    select value into v_gday   from private.chat_counters where bucket = v_gday_key;
    select value into v_gmonth from private.chat_counters where bucket = v_gmonth_key;

    if v_gmonth + p_cost_micros > p_month_budget_micros then
        return jsonb_build_object('allowed', false, 'reason', 'budget_month',
            'retry_after', ceil(extract(epoch from (date_trunc('month', v_utc) + interval '1 month' - v_utc)))::integer);
    end if;
    if v_gday + p_cost_micros > p_day_budget_micros then
        return jsonb_build_object('allowed', false, 'reason', 'budget_day', 'retry_after', v_to_midnight);
    end if;
    if v_day >= p_visitor_per_day then
        return jsonb_build_object('allowed', false, 'reason', 'visitor_day', 'retry_after', v_to_midnight);
    end if;
    if v_minute >= p_visitor_per_minute then
        return jsonb_build_object('allowed', false, 'reason', 'visitor_minute',
            'retry_after', 60 - floor(extract(second from v_utc))::integer);
    end if;

    update private.chat_counters set value = value + 1 where bucket in (v_minute_key, v_day_key);
    update private.chat_counters set value = value + p_cost_micros where bucket in (v_gday_key, v_gmonth_key);

    -- Opportunistic cleanup of expired buckets.
    if random() < 0.05 then
        delete from private.chat_counters where expires_at < v_now;
    end if;

    return jsonb_build_object(
        'allowed', true,
        'visitor_remaining_today', p_visitor_per_day - v_day - 1,
        'spent_today_micros', v_gday + p_cost_micros
    );
end;
$$;

revoke all on function public.chat_consume(text, bigint, integer, integer, bigint, bigint) from public;
grant execute on function public.chat_consume(text, bigint, integer, integer, bigint, bigint) to anon, authenticated, service_role;
