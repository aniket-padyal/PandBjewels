-- =====================================================================
-- Step 11: spam protection (rate limits) for inquiries
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 003_inquiry_tables.sql to have been run before.
--
-- Limits (checked when an inquiry is saved, so they work even when the
-- website runs on many servers at the same time):
--   - max 5 inquiries per HOUR from one internet connection (ip_hash)
--   - max 3 inquiries per DAY to one email address
-- Change the numbers in create_inquiry() below if needed, then run that part again.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Remember which internet connection each inquiry came from.
--    NOT the IP address itself: our server turns the IP into a scrambled
--    64-character code (HMAC-SHA256 with RATE_LIMIT_SECRET), so it can't be
--    turned back into the IP. Same connection → same code, enough for counting.
--    Older inquiries (before Step 11) have no code: null.
-- ---------------------------------------------------------------------
alter table public.inquiries
  add column ip_hash text,
  add constraint inquiries_ip_hash_format check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$');

-- Make "how many inquiries from X recently?" fast
create index inquiries_ip_hash_created_at_idx on public.inquiries (ip_hash, created_at);
create index inquiries_email_created_at_idx   on public.inquiries (email, created_at);

-- ---------------------------------------------------------------------
-- 2. create_inquiry() gets a new p_ip_hash input and checks the limits
--    BEFORE saving. The old version (without p_ip_hash) is removed.
-- ---------------------------------------------------------------------
drop function public.create_inquiry(text, text, text, text, text, text, jsonb);

create function public.create_inquiry(
  p_name     text,
  p_company  text,
  p_country  text,
  p_phone    text,
  p_email    text,
  p_message  text,
  p_items    jsonb,
  p_ip_hash  text
)
returns bigint
language plpgsql
security definer       -- runs with the function owner's rights...
set search_path = ''   -- ...so table names are written in full (public.x) for safety
as $$
declare
  new_id bigint;
begin
  -- Only one inquiry is saved at a time, so two requests at the same moment
  -- can't both slip under a limit. (Inquiries are rare, so this costs nothing.)
  perform pg_advisory_xact_lock(hashtext('create_inquiry'));

  -- Limit 1: one internet connection, last hour
  if p_ip_hash is not null and (
    select count(*) from public.inquiries
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'rate_limit: too many inquiries from this connection';
  end if;

  -- Limit 2: one email address, last 24 hours
  -- (stops someone using the form to flood a stranger's inbox with our confirmation email)
  if (
    select count(*) from public.inquiries
    where email = lower(p_email) and created_at > now() - interval '24 hours'
  ) >= 3 then
    raise exception 'rate_limit: too many inquiries for this email';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'An inquiry needs between 1 and 50 products';
  end if;

  insert into public.inquiries (name, company, country, phone, email, message, ip_hash)
  values (p_name, p_company, p_country, p_phone, lower(p_email), p_message, p_ip_hash)
  returning id into new_id;

  insert into public.inquiry_items
    (inquiry_id, product_id, product_name, product_code, quantity,
     price_min_paise, price_max_paise, contact_for_price)
  select new_id, item.product_id, item.product_name, item.product_code, item.quantity,
         item.price_min_paise, item.price_max_paise, coalesce(item.contact_for_price, false)
  from jsonb_to_recordset(p_items) as item(
    product_id        bigint,
    product_name      text,
    product_code      text,
    quantity          integer,
    price_min_paise   integer,
    price_max_paise   integer,
    contact_for_price boolean
  );

  return new_id;
end;
$$;

-- Only our server (secret key = service_role) may call it.
revoke execute on function public.create_inquiry(text, text, text, text, text, text, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.create_inquiry(text, text, text, text, text, text, jsonb, text)
  to service_role;

commit;
