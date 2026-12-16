import type { NextConfig } from "next";

// The host of OUR Supabase project, e.g. "abcd1234.supabase.co"
// (from .env.local / Vercel env variables).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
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
