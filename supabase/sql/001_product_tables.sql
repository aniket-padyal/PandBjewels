-- =====================================================================
-- Step 3: product tables (categories, products, product_images)
-- Run ONCE in Supabase → SQL Editor → paste → Run.
--
-- Everything is inside begin/commit: if any line fails, NOTHING is
-- created, so you never end up with half the tables.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 0. Remove the temporary table from Step 2
-- ---------------------------------------------------------------------
drop table if exists public.connection_test;

-- ---------------------------------------------------------------------
-- 1. CATEGORIES (Necklace, Bangles, ...)
-- ---------------------------------------------------------------------
create table public.categories (
  id          bigint generated always as identity primary key,  -- 1, 2, 3... set automatically
  name        text not null,                                    -- shown on the site: "Kanthi Mal"
  slug        text not null unique,                             -- used in URLs: "kanthi-mal"
  sort_order  integer not null default 0,                       -- lower number = shown first
  created_at  timestamptz not null default now(),

  -- slug may only contain lowercase letters, numbers and single dashes
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

-- ---------------------------------------------------------------------
-- 2. PRODUCTS (one row per design)
-- ---------------------------------------------------------------------
create table public.products (
  id                 bigint generated always as identity primary key,
  name               text not null,
  slug               text not null unique,              -- product page URL: /products/<slug>
  product_code       text unique,                       -- design number, e.g. "NK-101" (optional)
  description        text,
  category_id        bigint not null
                     references public.categories (id)
                     on delete restrict,                -- can't delete a category that still has products
  material           text,                              -- e.g. "Brass, gold plated"
  moq                integer not null,                  -- minimum order quantity (pieces)
  lot_size           integer not null,                  -- pieces per lot
  price_min_paise    integer,                           -- ₹120.00 is stored as 12000
  price_max_paise    integer,
  contact_for_price  boolean not null default false,    -- true = show "Contact for price"
  is_published       boolean not null default false,    -- false = hidden draft
  created_at         timestamptz not null default now(),

  constraint products_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint products_moq_positive check (moq > 0),
  constraint products_lot_size_positive check (lot_size > 0),
  constraint products_prices_not_negative
    check (price_min_paise >= 0 and price_max_paise >= 0),
  constraint products_price_range_valid
    check (price_min_paise <= price_max_paise),
  -- every product needs EITHER a full price range OR "contact for price"
  constraint products_price_or_contact
    check (contact_for_price or (price_min_paise is not null and price_max_paise is not null))
);

-- Makes "all products in category X" fast
create index products_category_id_idx on public.products (category_id);

-- ---------------------------------------------------------------------
-- 3. PRODUCT IMAGES (a product can have many photos)
-- ---------------------------------------------------------------------
create table public.product_images (
  id          bigint generated always as identity primary key,
  product_id  bigint not null
              references public.products (id)
              on delete cascade,              -- delete a product → its image rows go too
  image_url   text not null,                  -- for now: "/product-img/..." (Step 13: Supabase Storage)
  alt_text    text,                           -- description for screen readers / Google
  sort_order  integer not null default 0,     -- 0 = main photo
  created_at  timestamptz not null default now()
);

create index product_images_product_id_idx on public.product_images (product_id);

-- ---------------------------------------------------------------------
-- 4. SECURITY: Row Level Security (RLS)
--    RLS ON = locked by default. Each policy below opens ONE door.
--    There are NO insert/update/delete policies, so the website's public
--    key can never change products. Admin write rules come in Step 12-13.
--    (The Supabase dashboard is you, the owner, and is not limited by RLS.)
-- ---------------------------------------------------------------------
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;

create policy "Anyone can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

create policy "Anyone can read published products"
  on public.products
  for select
  to anon, authenticated
  using (is_published = true);

create policy "Anyone can read images of published products"
  on public.product_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
    )
  );

-- Extra safety layer on top of RLS: the website roles may only READ.
-- (Step 13 will grant write access to logged-in admins only.)
revoke all on public.categories, public.products, public.product_images from anon, authenticated;
grant select on public.categories, public.products, public.product_images to anon, authenticated;

commit;
