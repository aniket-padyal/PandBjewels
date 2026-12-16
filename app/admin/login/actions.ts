"use server"; // Runs ONLY on the server

// The Server Action behind the admin login form.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  error: string | null;
  email: string; // sent back so the email box stays filled in after an error
};

// The SAME message for "wrong email", "wrong password" and "not an admin":
// otherwise a stranger could find out which emails have an account.
const WRONG = "Email or password is wrong, or this account has no admin access.";

export async function logIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  // Passwords are NOT trimmed: a space can be part of a password
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (!email || !password) {
    return { error: "Please enter your email and password.", email };
  }
  if (email.length > 254 || password.length > 200) {
    return { error: WRONG, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Supabase blocks many attempts in a row (status 429)
    if (error.status === 429) {
      return { error: "Too many login attempts. Please wait a few minutes and try again.", email };
    }
    return { error: WRONG, email };
  }

  // The password was right, but is this account an admin?
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || isAdmin !== true) {
    // Not an admin: log straight out again, so no login cookie is left behind
    await supabase.auth.signOut();
    return { error: WRONG, email };
  }

  // redirect() must be outside try/catch: it works by throwing a special signal
  redirect("/admin");
}
