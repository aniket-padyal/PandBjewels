-- =====================================================================
-- Step 13b: product photos in Supabase Storage
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 001 (product tables) and 005 (is_admin()) first.
--
-- Creates the Storage "bucket" (a folder for files) product-images:
--   - anyone can VIEW the photos (the catalogue is public)
--   - only admins can upload, replace or delete them
--   - the bucket itself refuses files over 5 MB and anything that isn't
--     a JPG, PNG or WebP picture (a second lock, even if someone skips our page)
-- And lets admins add, change and delete rows in product_images.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. The bucket. public = true: photos have a normal web address that
--    anyone can open (needed for the catalogue and WhatsApp previews).
--    Public only means VIEWING: writing is controlled by the rules below.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,                                           -- 5 MB, in bytes
  array['image/jpeg', 'image/png', 'image/webp']
);

-- ---------------------------------------------------------------------
-- 2. Storage rules: only admins may manage files in this bucket.
--    (storage.objects = every file in every bucket; bucket_id picks ours.)
--    Admins also need "select" to delete files (Storage looks the file up first).
-- ---------------------------------------------------------------------
create policy "Admins can see product image files"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

create policy "Admins can upload product image files"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "Admins can replace product image files"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));

create policy "Admins can delete product image files"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

-- ---------------------------------------------------------------------
-- 3. product_images table: admins may add, change (e.g. main photo) and
--    delete photo rows. Reading was already set up in 001 and 006.
-- ---------------------------------------------------------------------
create policy "Admins can add product images"
  on public.product_images
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admins can edit product images"
  on public.product_images
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete product images"
  on public.product_images
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Logged-in users may TRY to write; the policies above decide (only admins succeed)
grant insert, update, delete on public.product_images to authenticated;

commit;
