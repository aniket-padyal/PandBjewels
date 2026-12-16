-- =====================================================================
-- Step 8: inquiry tables (inquiries, inquiry_items) + create_inquiry()
-- Run ONCE in Supabase → SQL Editor → paste → Run.
--
-- Everything is inside begin/commit: if any line fails, NOTHING is
-- created, so you never end up with half the tables.
--
-- Inquiries contain personal data (name, email, phone), so these tables are
-- LOCKED: the website's public key can't read OR write them. Only our own
-- server can save an inquiry, using the secret key (SUPABASE_SECRET_KEY in
-- .env.local), after it has checked every field (lib/inquiry-validation.ts).
-- That way nobody can skip our checks by sending data straight to Supabase.
-- Admins get read/update access in Step 12-14.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. INQUIRIES (one row per quote request: who is asking)
-- ---------------------------------------------------------------------
create table public.inquiries (
  id          bigint generated always as identity primary key,  -- also the inquiry number shown to the buyer
  name        text not null,
  company     text,                                             -- optional
  country     text not null,
  phone       text not null,
  email       text not null,
  message     text,                                             -- optional
  status      text not null default 'new',                      -- used by the admin panel (Step 14)
  created_at  timestamptz not null default now(),

  -- Second safety net: the server already checks all of this,
  -- but the database refuses bad data too.
  constraint inquiries_name_length    check (char_length(name) between 2 and 100),
  constraint inquiries_company_length check (company is null or char_length(company) <= 150),
  constraint inquiries_country_length check (char_length(country) between 2 and 60),
  constraint inquiries_phone_length   check (char_length(phone) between 7 and 30),
  constraint inquiries_email_format   check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint inquiries_message_length check (message is null or char_length(message) <= 2000),
  constraint inquiries_status_valid
    check (status in ('new', 'contacted', 'sample_sent', 'won', 'lost'))
);

-- Newest inquiries first in the admin list
create index inquiries_created_at_idx on public.inquiries (created_at desc);

-- ---------------------------------------------------------------------
-- 2. INQUIRY ITEMS (which products, and how many pieces of each)
--    The product's name, code and price range are COPIED here at the moment
--    of the inquiry. If the owner changes or deletes the product later,
--    the inquiry still shows what the buyer actually saw.
-- ---------------------------------------------------------------------
create table public.inquiry_items (
  id                 bigint generated always as identity primary key,
  inquiry_id         bigint not null
                     references public.inquiries (id)
                     on delete cascade,             -- delete an inquiry → its items go too
  product_id         bigint
                     references public.products (id)
                     on delete set null,            -- product deleted later → keep the row, link becomes empty
  product_name       text not null,
  product_code       text,
  quantity           integer not null,              -- pieces
  price_min_paise    integer,
  price_max_paise    integer,
  contact_for_price  boolean not null default false,
  created_at         timestamptz not null default now(),

  constraint inquiry_items_quantity_valid check (quantity between 1 and 100000),
  -- the same product only once per inquiry
  constraint inquiry_items_one_row_per_product unique (inquiry_id, product_id)
);

create index inquiry_items_inquiry_id_idx on public.inquiry_items (inquiry_id);
create index inquiry_items_product_id_idx on public.inquiry_items (product_id);  -- "most inquired products" (Step 15)

-- ---------------------------------------------------------------------
-- 3. SECURITY: Row Level Security ON, and NO policies.
--    No policy = no door: the public key (anon) and logged-in users
--    (authenticated) can't see or change a single row.
--    The secret key (service_role) is not limited by RLS: only our server has it.
-- ---------------------------------------------------------------------
alter table public.inquiries     enable row level security;
alter table public.inquiry_items enable row level security;

-- Extra safety layer on top of RLS: take away every table right from the website roles.
revoke all on public.inquiries, public.inquiry_items from anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. create_inquiry(): saves the inquiry AND its items in one go.
--    A function runs as one transaction: if saving any item fails,
--    the inquiry row is undone too, so you never get half an inquiry.
--    Returns the new inquiry's id (the inquiry number).
--
--    p_items is a JSON list prepared by our server, e.g.
--    [{"product_id": 3, "product_name": "Necklace Design 01", "product_code": "NK-101",
--      "quantity": 36, "price_min_paise": 18000, "price_max_paise": 25000,
--      "contact_for_price": false}]
-- ---------------------------------------------------------------------
create function public.create_inquiry(
  p_name     text,
  p_company  text,
  p_country  text,
  p_phone    text,
  p_email    text,
  p_message  text,
  p_items    jsonb
)
returns bigint
language plpgsql
security definer       -- runs with the function owner's rights...
set search_path = ''   -- ...so table names are written in full (public.x) for safety
as $$
declare
  new_id bigint;
begin
  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'An inquiry needs between 1 and 50 products';
  end if;

  insert into public.inquiries (name, company, country, phone, email, message)
  values (p_name, p_company, p_country, p_phone, p_email, p_message)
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
-- Postgres lets everyone run new functions by default, so take that away first.
revoke execute on function public.create_inquiry(text, text, text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_inquiry(text, text, text, text, text, text, jsonb)
  to service_role;

commit;
