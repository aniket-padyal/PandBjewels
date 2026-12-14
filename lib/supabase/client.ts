// Supabase connection for code that runs in the BROWSER
// (components that start with "use client").
import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./env";

export function createClient() {
  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}
