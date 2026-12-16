"use server"; // Runs ONLY on the server

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// "Log out" button: removes the login cookie, back to the login page
export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
