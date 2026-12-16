// "Is this visitor a logged-in admin?" SERVER ONLY.
//
// Every admin page, admin Server Action and admin API route must call this.
// Hiding buttons in the browser is NOT protection: anyone can type /admin or
// call an admin address directly, so the check has to happen on the server.
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminCheck =
  | { status: "admin"; userId: string; email: string }
  | { status: "not-logged-in" }
  | { status: "not-admin"; email: string }; // logged in, but not in admin_users

// cache(): if a layout, a page and a button all check during ONE page load,
// Supabase is only asked once.
export const checkAdmin = cache(async (): Promise<AdminCheck> => {
  const supabase = await createClient();

  // getUser() asks Supabase's server who belongs to the login cookie.
  // (Safer than reading the cookie ourselves: a copied or faked cookie fails here.)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "not-logged-in" };
  }

  // Is this user listed in admin_users? (see supabase/sql/005_admin_users.sql)
  const { data: isAdmin, error } = await supabase.rpc("is_admin");

  if (error) {
    // Can't tell → treat as "no". The page shows the error screen instead.
    throw new Error(`Could not check admin access: ${error.message}`);
  }

  return isAdmin === true
    ? { status: "admin", userId: user.id, email: user.email ?? "" }
    : { status: "not-admin", email: user.email ?? "" };
});

// For admin PAGES and Server Actions: returns the admin, or sends the visitor away.
//   not logged in → /admin/login
//   logged in, not an admin → /admin/no-access
export async function requireAdmin(): Promise<Extract<AdminCheck, { status: "admin" }>> {
  const check = await checkAdmin();

  if (check.status === "not-logged-in") redirect("/admin/login");
  if (check.status === "not-admin") redirect("/admin/no-access");

  return check;
}
