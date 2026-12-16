// Supabase connection with the SECRET key. SERVER ONLY.
//
// The secret key skips Row Level Security: it can read and write every table,
// including inquiries (personal data). So:
// - it lives only in .env.local / Vercel env variables as SUPABASE_SECRET_KEY
//   (no NEXT_PUBLIC_ in front → Next.js never puts it in browser code)
// - `import "server-only"` makes the build FAIL if a "use client" file ever
//   imports this file by mistake
// - use it only for jobs the public key is not allowed to do, after checking
//   the data yourself (e.g. saving a validated inquiry)
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!secretKey) {
    throw new Error(
      "Missing SUPABASE_SECRET_KEY. Locally: add it to .env.local (see .env.example) " +
        "and restart `npm run dev`. On Vercel: add it in Settings → Environment Variables.",
    );
  }

  return createClient(supabaseUrl, secretKey, {
    // This connection never logs anyone in, so don't store or refresh sessions
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
