-- =====================================================================
-- Step 3: starter data (PLACEHOLDER values, replace with real ones later)
-- Run ONCE, after 001_product_tables.sql.
-- Running it twice fails on purpose (slugs must be unique), nothing is duplicated.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
insert into public.categories (name, slug, sort_order) values
  ('Necklace',     'necklace',     1),
  ('Necklace Set', 'necklace-set', 2),
  ('Kanthi Mal',   'kanthi-mal',   3),
  ('Bangles',      'bangles',      4);

-- ---------------------------------------------------------------------
-- Products
-- category_slug is used to look up the right category_id.
-- Prices are in PAISE: 18000 = ₹180.00
-- ---------------------------------------------------------------------
insert into public.products
  (name, slug, product_code, description, category_id, material,
   moq, lot_size, price_min_paise, price_max_paise, contact_for_price, is_published)
select
  v.name, v.slug, v.product_code, v.description, c.id, v.material,
  v.moq, v.lot_size, v.price_min_paise, v.price_max_paise, v.contact_for_price, v.is_published
from (values
  -- name,                 slug,                  code,     description,                         category_slug,  material,                    moq, lot, min,   max,   contact, published
  ('Necklace Design 01',   'necklace-design-01',  'NK-101', 'PLACEHOLDER description.',          'necklace',     'Brass, gold plated',        24,  12,  18000, 25000, false,   true),
  ('Necklace Design 02',   'necklace-design-02',  'NK-102', 'PLACEHOLDER description.',          'necklace',     'Alloy, gold plated',        24,  12,  15000, 22000, false,   true),
  ('Necklace Design 03',   'necklace-design-03',  'NK-103', 'PLACEHOLDER: contact for price.',   'necklace',     'Brass, kundan stones',      12,  6,   null,  null,  true,    true),
  ('Necklace Set 01',      'necklace-set-01',     'NS-201', 'PLACEHOLDER description.',          'necklace-set', 'Brass, gold plated',        12,  6,   45000, 65000, false,   true),
  ('Necklace Set 02',      'necklace-set-02',     'NS-202', 'PLACEHOLDER description.',          'necklace-set', 'Copper, antique finish',    12,  6,   52000, 70000, false,   true),
  ('Kanthi Mal 01',        'kanthi-mal-01',       'KM-301', 'PLACEHOLDER description.',          'kanthi-mal',   'Brass, gold plated',        24,  12,  22000, 30000, false,   true),
  ('Kanthi Mal 02',        'kanthi-mal-02',       'KM-302', 'PLACEHOLDER description.',          'kanthi-mal',   'Alloy, gold plated',        24,  12,  20000, 28000, false,   true),
  ('Bangles Set 01',       'bangles-set-01',      'BG-401', 'PLACEHOLDER description.',          'bangles',      'Alloy, gold plated',        48,  24,  6000,  9500,  false,   true),
  -- HIDDEN on purpose (is_published = false): used to test that drafts stay private
  ('Bangles Set 02',       'bangles-set-02',      'BG-402', 'PLACEHOLDER: hidden draft.',        'bangles',      'Alloy, oxidised finish',    48,  24,  5500,  8500,  false,   false)
) as v(name, slug, product_code, description, category_slug, material,
       moq, lot_size, price_min_paise, price_max_paise, contact_for_price, is_published)
join public.categories c on c.slug = v.category_slug;

-- ---------------------------------------------------------------------
-- Product images (photos already in public/product-img/)
-- sort_order 0 = main photo
-- ---------------------------------------------------------------------
insert into public.product_images (product_id, image_url, alt_text, sort_order)
select p.id, v.image_url, p.name || ' - photo ' || (v.sort_order + 1), v.sort_order
from (values
  ('necklace-design-01', '/product-img/Necklace-1.jpeg',    0),
  ('necklace-design-01', '/product-img/Necklace-2.jpeg',    1),
  ('necklace-design-02', '/product-img/Necklace-3.jpeg',    0),
  ('necklace-design-02', '/product-img/Necklace-4.jpeg',    1),
  ('necklace-design-03', '/product-img/Necklace-5.jpeg',    0),
  ('necklace-design-03', '/product-img/Necklace-6.jpeg',    1),
  ('necklace-set-01',    '/product-img/NecklaceSet-1.jpeg', 0),
  ('necklace-set-01',    '/product-img/NecklaceSet-2.jpeg', 1),
  ('necklace-set-02',    '/product-img/NecklaceSet-3.jpeg', 0),
  ('necklace-set-02',    '/product-img/NecklaceSet-4.jpeg', 1),
  ('kanthi-mal-01',      '/product-img/KanthiMal-1.jpeg',   0),
  ('kanthi-mal-01',      '/product-img/KanthiMal-2.jpeg',   1),
  ('kanthi-mal-02',      '/product-img/KanthiMal-3.jpeg',   0),
  ('kanthi-mal-02',      '/product-img/KanthiMal-4.jpeg',   1),
  ('kanthi-mal-02',      '/product-img/KanthiMal-5.jpeg',   2),
  ('bangles-set-01',     '/product-img/Bangles-1.jpeg',     0),
  ('bangles-set-01',     '/product-img/Bangles-2.jpeg',     1),
  ('bangles-set-01',     '/product-img/Bangles-3.jpeg',     2),
  ('bangles-set-02',     '/product-img/Bangles-4.jpeg',     0),
  ('bangles-set-02',     '/product-img/Bangles-5.jpeg',     1)
) as v(product_slug, image_url, sort_order)
join public.products p on p.slug = v.product_slug;

commit;

-- ---------------------------------------------------------------------
-- Quick check (run separately if you like): expect 4 / 9 / 20
-- select
--   (select count(*) from public.categories)     as categories,
--   (select count(*) from public.products)       as products,
--   (select count(*) from public.product_images) as images;
-- ---------------------------------------------------------------------
