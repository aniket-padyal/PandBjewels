-- =====================================================================
-- Admins can delete an inquiry (e.g. spam or a test) from the admin panel.
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 003 (inquiry tables), 005 (is_admin()) and 008 (admin inquiry rules) first.
--
-- Until now nobody could delete an inquiry through the website (see 008).
-- This opens that door ONLY for logged-in admins (is_admin() = true).
-- Visitors and non-admin accounts still can't delete (or even see) anything.
-- The admin panel also checks requireAdmin() on the server: two locks.
--
-- The inquiry's products (inquiry_items) are deleted together with it
-- automatically: 003 created that link with "on delete cascade".
-- =====================================================================

begin;

create policy "Admins can delete inquiries"
  on public.inquiries
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Logged-in users may now TRY to delete; the rule above decides who
-- succeeds (only admins). Visitors who aren't logged in (anon) get nothing.
grant delete on public.inquiries to authenticated;

commit;
