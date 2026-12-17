-- =====================================================================
-- Step 15: inquiry_stats(), the numbers for the admin stats dashboard
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 003, 005 (is_admin()) and 008 (admins can read inquiries) first.
--
-- Why count in the database? Supabase sends at most 1,000 rows per request,
-- so fetching every inquiry and counting on the website would give WRONG
-- numbers once there are more than 1,000. The database can count any amount
-- and only sends back the totals.
--
-- Safety:
--   - "security invoker": it runs with the rights of whoever calls it, so the
--     Step 14 rules still apply (only admins can read inquiries).
--   - It also checks is_admin() itself and refuses everyone else.
--   - Visitors who aren't logged in can't run it at all.
--   - It only READS. It can't change anything.
--
-- Days are counted in Indian time (Asia/Kolkata): an inquiry sent at
-- 1 am in India counts on that day, not the day before.
--
-- Inputs:  p_from, p_to = first and last day (both included).
--          p_from null = since the first inquiry; p_to null = today.
--          p_group = 'day' or 'week' (weeks start on Monday). Ranges longer
--          than 400 days are always shown per week (too many bars otherwise).
-- =====================================================================

begin;

create function public.inquiry_stats(p_from date, p_to date, p_group text)
returns jsonb
language plpgsql
stable                 -- only reads
security invoker       -- runs with the caller's own rights (RLS applies)
set search_path = ''   -- table names are written in full (public.x) for safety
as $$
declare
  v_from   date := p_from;
  v_to     date := p_to;
  v_group  text := p_group;
  v_result jsonb;
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'Only admins can see inquiry stats' using errcode = '42501';
  end if;

  if v_group is null or v_group not in ('day', 'week') then
    raise exception 'p_group must be day or week';
  end if;

  if v_to is null then
    v_to := (now() at time zone 'Asia/Kolkata')::date;
  end if;
  if v_from is null then
    select coalesce(min((created_at at time zone 'Asia/Kolkata')::date), v_to)
      into v_from
      from public.inquiries;
  end if;
  if v_from > v_to then
    raise exception 'From must be on or before To';
  end if;
  if v_group = 'day' and v_to - v_from > 400 then
    v_group := 'week';
  end if;

  with picked as (
    -- The inquiries in the range: from 00:00 Indian time on p_from
    -- up to (not including) 00:00 Indian time on the day after p_to
    select i.id, i.status, i.country,
           (i.created_at at time zone 'Asia/Kolkata')::date as day
    from public.inquiries i
    where i.created_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
      and i.created_at <  ((v_to + 1)::timestamp at time zone 'Asia/Kolkata')
  ),
  periods as (
    -- Every day (or week) in the range, also the ones with 0 inquiries
    select generate_series(
             date_trunc(v_group, v_from::timestamp),
             date_trunc(v_group, v_to::timestamp),
             ('1 ' || v_group)::interval
           )::date as period
  ),
  per_period as (
    select date_trunc(v_group, day::timestamp)::date as period, count(*) as n
    from picked
    group by 1
  ),
  products as (
    -- Most inquired products. A product is counted by its id; deleted
    -- products (id empty) by the name the buyer saw. The name shown is the
    -- one from the newest inquiry (in case the product was renamed).
    select ii.product_id,
           (array_agg(ii.product_name order by ii.id desc))[1] as name,
           (array_agg(ii.product_code order by ii.id desc))[1] as code,
           count(*)          as inquiries,  -- a product is in an inquiry at most once
           sum(ii.quantity)  as pieces
    from public.inquiry_items ii
    join picked p on p.id = ii.inquiry_id
    group by coalesce(ii.product_id::text, 'deleted:' || ii.product_name), ii.product_id
    order by inquiries desc, pieces desc, name
    limit 10
  )
  select jsonb_build_object(
    'from',  v_from,
    'to',    v_to,
    'group', v_group,
    'total', (select count(*) from picked),
    'by_status', (
      select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
      from (select status, count(*) as n from picked group by status) s
    ),
    'series', (
      select coalesce(jsonb_agg(jsonb_build_object('period', pr.period, 'count', coalesce(pp.n, 0))
                                order by pr.period), '[]'::jsonb)
      from periods pr
      left join per_period pp on pp.period = pr.period
    ),
    'countries', (
      select coalesce(jsonb_agg(jsonb_build_object('country', country, 'count', n)
                                order by n desc, country), '[]'::jsonb)
      from (select country, count(*) as n from picked group by country) c
    ),
    'top_products', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'product_id', product_id, 'name', name, 'code', code,
               'inquiries', inquiries, 'pieces', pieces)
             order by inquiries desc, pieces desc, name), '[]'::jsonb)
      from products
    )
  )
  into v_result;

  return v_result;
end;
$$;

-- Only logged-in users may TRY it (and inside, only admins get an answer).
-- Postgres lets everyone run new functions by default, so take that away first.
revoke execute on function public.inquiry_stats(date, date, text) from public, anon;
grant execute on function public.inquiry_stats(date, date, text) to authenticated;

commit;
