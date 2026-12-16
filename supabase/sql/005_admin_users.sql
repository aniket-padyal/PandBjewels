-- =====================================================================
-- Step 12: who is an admin (admin_users) + is_admin()
-- Run ONCE in Supabase → SQL Editor → paste → Run.
--
-- Logging in (Supabase Auth) only says WHO someone is. Being logged in is
-- NOT enough to use the admin panel: the person must also be listed here.
-- Remove a row → that person loses admin access straight away.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. ADMIN USERS: one row per admin. user_id = the id of their login
--    account in Supabase Auth (Authentication → Users).
-- ---------------------------------------------------------------------
create table public.admin_users (
  user_id     uuid primary key
              references auth.users (id)
              on delete cascade,        -- account deleted → admin row goes too
  created_at  timestamptz not null default now()
);

-- Locked: nobody can read or change this list through the website.
-- You manage it in the Supabase dashboard / SQL editor.
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. is_admin(): "is the person who is logged in RIGHT NOW an admin?"
--    auth.uid() = the id of the logged-in user (null when nobody is).
--    security definer: it may look at admin_users even though nobody else can.
--    Used by the website's server checks (lib/auth/admin.ts), and from Step 13
--    in the database rules (RLS), e.g. "only admins may edit products".
-- ---------------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql
stable                 -- same answer during one query (faster inside RLS rules)
security definer
set search_path = ''   -- table names are written in full (public.x) for safety
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

-- Only logged-in users need to ask (for everyone else the answer is always "no")
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

commit;

-- =====================================================================
-- AFTER the above: make the owner an admin. Create the owner's account first
-- (Authentication → Users → Add user), then run this with THEIR email:
--
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'owner@example.com';
--
-- It should say "Success. 1 row affected". 0 rows = no account with that email.
-- =====================================================================
