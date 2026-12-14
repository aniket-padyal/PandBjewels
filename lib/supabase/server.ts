// Supabase connection for code that runs on the SERVER
// (pages without "use client", API routes, server actions).
//
// It reads and writes cookies so that, from Step 12, Supabase knows
// which admin is logged in. Create a new client for every request:
//   const supabase = await createClient();
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublishableKey, supabaseUrl } from "./env";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Pages are not allowed to set cookies, only API routes and server
          // actions can. Safe to ignore here: login cookies will be refreshed
          // elsewhere when we add admin login (Step 12).
        }
      },
    },
  });
}
