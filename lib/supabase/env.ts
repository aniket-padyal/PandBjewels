// Reads the Supabase settings from environment variables (.env.local locally,
// Vercel "Environment Variables" in production).
// Both values start with NEXT_PUBLIC_, so they are safe to use in the browser.
// The data is protected by Row Level Security (RLS) in the database, not by hiding these.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Fail early with a clear message instead of a confusing error later.
if (!url || !publishableKey) {
  throw new Error(
    "Missing Supabase settings: NEXT_PUBLIC_SUPABASE_URL and " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
      "Locally: add them to .env.local (see .env.example) and restart `npm run dev`. " +
      "On Vercel: add them in Settings → Environment Variables for this environment " +
      "(Production / Preview), then redeploy.",
  );
}

export const supabaseUrl = url;
export const supabasePublishableKey = publishableKey;
