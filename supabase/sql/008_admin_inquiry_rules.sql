-- =====================================================================
-- Step 14: admins can read inquiries and track them (status + notes)
-- Run ONCE in Supabase → SQL Editor → paste → Run.
-- Needs 003 (inquiry tables), 004 (spam protection) and 005 (is_admin()) first.
--
-- Until now NOBODY could read inquiries through the website, not even the
-- admin: only our server could save them (create_inquiry). This opens doors
-- ONLY for logged-in admins (is_admin() = true):
--   - read all inquiries and their products
--   - change an inquiry's STATUS and OWNER NOTES, and nothing else
--     (what the buyer typed stays exactly as they sent it)
-- Nobody can delete an inquiry from the website.
-- Visitors and non-admin accounts still can't see a single inquiry.
-- The admin panel also checks requireAdmin() on the server: two locks.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. New columns
-- ---------------------------------------------------------------------
alter table public.inquiries
  add column owner_notes text,        -- private notes, only the admin sees them
  add column updated_at  timestamptz, -- when status or notes last changed (null = never)
  add constraint inquiries_owner_notes_length
    check (owner_notes is null or char_length(owner_notes) <= 5000);

-- Make the status tabs ("all New inquiries, newest first") fast
create index inquiries_status_created_at_idx on public.inquiries (status, created_at desc);

-- ---------------------------------------------------------------------
-- 2. updated_at is filled in by the database itself on every change,
--    so it is always right (the website can't set it to a fake time).
-- ---------------------------------------------------------------------
create function public.set_inquiry_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row
  execute function public.set_inquiry_updated_at();

-- ---------------------------------------------------------------------
-- 3. Rules (policies). (select public.is_admin()) in brackets: Postgres asks
--    once per query instead of once per row.
-- ---------------------------------------------------------------------
create policy "Admins can read inquiries"
  on public.inquiries
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can update inquiries"
  on public.inquiries
  for update
  to authenticated
  using ((select public.is_admin()))        -- which rows they may change
  with check ((select public.is_admin()));  -- what the rows may become

create policy "Admins can read inquiry items"
  on public.inquiry_items
  for select
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- 4. Table rights. Step 8 took away ALL rights from the website roles.
--    Logged-in users may now TRY to read, and to change ONLY these two
--    columns; the rules above decide who succeeds (only admins).
--    Visitors who aren't logged in (anon) still get nothing.
--    No insert or delete for anyone: new inquiries only come in through
--    create_inquiry() on our server.
-- ---------------------------------------------------------------------
grant select on public.inquiries, public.inquiry_items to authenticated;
grant update (status, owner_notes) on public.inquiries to authenticated;

commit;
