-- =====================================================================
-- Step 13a: admins can manage products
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 001 (product tables) and 005 (admin_users + is_admin()) first.
--
-- Until now the website could only READ published products. These rules
-- open new doors, but ONLY for logged-in admins (is_admin() = true):
--   - read ALL products, hidden ones too (and their images)
--   - add, edit and delete products
-- Everyone else is exactly as before: they can only read published products.
-- The admin panel also checks requireAdmin() on the server: two locks.
-- =====================================================================

begin;

-- (select public.is_admin()) in brackets: Postgres then asks once per query
-- instead of once per row, which keeps big lists fast.

create policy "Admins can read all products"
  on public.products
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can read all product images"
  on public.product_images
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can add products"
  on public.products
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admins can edit products"
  on public.products
  for update
  to authenticated
  using ((select public.is_admin()))        -- which rows they may change
  with check ((select public.is_admin()));  -- what the rows may become

create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Step 3 allowed the website roles to only READ. Logged-in users now also get
-- the right to TRY writing products; the policies above decide who succeeds
-- (only admins). Visitors who aren't logged in (anon) still can only read.
grant insert, update, delete on public.products to authenticated;

commit;
