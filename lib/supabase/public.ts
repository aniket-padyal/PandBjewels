// Supabase connection for PUBLIC data (published products, categories)
// that is the same for every visitor: the homepage and the sitemap.
//
// Unlike lib/supabase/server.ts it doesn't read the login cookie. Reading
// cookies makes Next.js build the page again for every single visit;
// without them, the page can be built once, kept ready, and refreshed
// every few minutes or when the admin changes a product. Much faster.
//
// It uses the publishable key, so Row Level Security still applies:
// it can only read what any visitor can read (published products).
import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env";

export function createPublicClient() {
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
