import type { NextConfig } from "next";

// The host of OUR Supabase project, e.g. "abcd1234.supabase.co"
// (from .env.local / Vercel env variables).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  // Put the title, description and share-preview tags in the page's <head>
  // straight away, for EVERY visitor (Google, Lighthouse, browsers), not
  // only for the bots Next.js knows. Our pages need the same data for the
  // page itself, so this costs almost nothing.
  htmlLimitedBots: /.*/,
  images: {
    // next/image only shows (and resizes) photos from addresses listed here.
    // Allowed: our own site (always), and ONLY the product-images bucket of
    // OUR Supabase project (Step 13b). Nothing else on the internet.
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/product-images/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
