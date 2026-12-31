-- J-CLOCK anonymous counts in Supabase. Same idea as J-FRUITS (project tpwdhsejqhpmiuhmlekr).
-- Paste into Supabase, SQL Editor, and press Run. Needs no password. Safe to run again.
--
--   jstats.jclock_use     per-day totals, one row per combination, n = how many times it happened.
--                         The public API does not serve this schema: nobody can read or change it from the internet.
--   public.jclock_count   the only thing the clock can call. It checks every value and adds 1.
--
-- Nothing identifies a person: no ids, no cookies, no IP.

begin;  -- all or nothing

create schema if not exists jstats;
revoke all on schema jstats from public, anon, authenticated;

create table if not exists jstats.jclock_use (
  day      date     not null,              -- UTC day it happened (counts made offline arrive later)
  event    text     not null,              -- open | use | test | midnight | share | qr | kofi | install | font | sound | lang
  detail   text     not null default '-',  -- open: direct, friend; use: clock, count; test: start, end; share: shared, copied; kofi: year, more, midnight
  kind     text     not null,              -- new (first day on this device, first open) | again (same day) | back (an earlier day)
  since    text     not null default '-',  -- kind=back: days since the first open: 1 | 2-7 | 8-30 | 31+
  app      smallint not null default 0,    -- 1 = opened from the home screen, 0 = browser
  device   text     not null default '-',  -- iphone | ipad | android | computer
  country  text     not null default 'XX', -- two letters from Cloudflare, XX = unknown
  tz       text     not null default '-',  -- device time zone, e.g. Asia/Tokyo
  n        bigint   not null default 0,
  secs_sum bigint   not null default 0,    -- use: seconds on screen
  primary key (day, event, detail, kind, since, app, device, country, tz)
);
alter table jstats.jclock_use enable row level security;
revoke all on table jstats.jclock_use from public, anon, authenticated;

-- evs: up to 50 signals [{e: event, x: detail, k: kind, b: since, d: day, s: seconds}]. Unknown values are ignored.
-- New rows stop at 10,000 per arrival day or once the table passes 100 MB, so a flood can't fill the free database.
create or replace function public.jclock_count(evs jsonb, app int default 0, dev text default null, tz text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  hdr    json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  today  date := (now() at time zone 'utc')::date;
  v_ctry text := coalesce(substring(upper(hdr->>'cf-ipcountry') from '^[A-Z]{2}$'), 'XX');
  v_app  smallint := case when app = 1 then 1 else 0 end;
  v_dev  text := case when dev in ('iphone', 'ipad', 'android', 'computer') then dev else '-' end;
  v_tz   text := '-';
  r jsonb; e text; x text; k text; b text; d date; s bigint;
begin
  if evs is null or jsonb_typeof(evs) <> 'array' or jsonb_array_length(evs) > 50 then return; end if;
  if tz ~ '^([A-Za-z]+(/[A-Za-z0-9_+-]+){1,2}|UTC)$' and length(tz) <= 40 then
    begin
      perform now() at time zone tz;  -- a real time zone, else it stays '-'
      v_tz := tz;
    exception when others then null;
    end;
  end if;
  for r in select value from jsonb_array_elements(evs) loop
    if jsonb_typeof(r) <> 'object' then continue; end if;
    e := r->>'e'; x := coalesce(r->>'x', '-'); k := r->>'k';
    if k is null or k not in ('new', 'again', 'back') then continue; end if;
    if not coalesce(case e
      when 'open'     then x in ('direct', 'friend')
      when 'use'      then x in ('clock', 'count')
      when 'test'     then x in ('start', 'end')
      when 'share'    then x in ('shared', 'copied')
      when 'kofi'     then x in ('year', 'more', 'midnight')
      when 'sound'    then x in ('on', 'off')
      when 'font'     then x in ('clear', 'modern', 'round', 'tall', 'poster', 'tech', 'code', 'digital')
      when 'lang'     then x ~ '^[a-z]{2}(-Han[st])?$'
      when 'midnight' then x = '-'
      when 'qr'       then x = '-'
      when 'install'  then x = '-'
    end, false) then continue; end if;
    b := case when k = 'back' and r->>'b' in ('1', '2-7', '8-30', '31+') then r->>'b' else '-' end;
    d := case when r->>'d' ~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9])$|^20[0-9]{2}-(0[13-9]|1[0-2])-30$|^20[0-9]{2}-(0[13578]|1[02])-31$'
              then (r->>'d')::date else today end;
    if d > today or d < today - 14 then d := today; end if;
    s := case when e = 'use' and r->>'s' ~ '^[0-9]{1,6}$' then least((r->>'s')::bigint, 86400) else 0 end;

    update jstats.jclock_use u set n = u.n + 1, secs_sum = u.secs_sum + s
     where u.day = d and u.event = e and u.detail = x and u.kind = k and u.since = b and u.app = v_app
       and u.device = v_dev and u.country = v_ctry and u.tz = v_tz;
    if found then continue; end if;
    if (select count(*) from jstats.jclock_use u where u.day = d) >= 10000
       or pg_total_relation_size('jstats.jclock_use') > 100 * 1024 * 1024 then continue; end if;
    insert into jstats.jclock_use (day, event, detail, kind, since, app, device, country, tz, n, secs_sum)
    values (d, e, x, k, b, v_app, v_dev, v_ctry, v_tz, 1, s)
    on conflict on constraint jclock_use_pkey do update
      set n = jstats.jclock_use.n + 1, secs_sum = jstats.jclock_use.secs_sum + excluded.secs_sum;
  end loop;
end;
$$;
revoke all on function public.jclock_count from public, anon, authenticated;
grant execute on function public.jclock_count to anon;

-- The analytics collector (made by the J-FRUITS script) may read this table too.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'jstats_reader') then
    grant select on table jstats.jclock_use to jstats_reader;
    drop policy if exists jstats_reader_reads on jstats.jclock_use;
    create policy jstats_reader_reads on jstats.jclock_use for select to jstats_reader using (true);
  end if;
end;
$$;

commit;

select 'J-CLOCK counting is ready' as result;
