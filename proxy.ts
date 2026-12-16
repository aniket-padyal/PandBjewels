// Proxy (called "middleware" before Next.js 16): runs on the server BEFORE a
// page is made. Here it only keeps the admin's login fresh.
//
// Supabase's login cookie expires after a while and must be renewed. Pages
// (Server Components) aren't allowed to write cookies, so the renewal happens
// here, for every admin request.
//
// This is NOT the security check: that's requireAdmin() in lib/auth/admin.ts,
// which every admin page and API route calls.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Give the renewed cookie to the page that is about to be made...
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        // ...and send it back to the browser
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // "Don't cache this": a cached login cookie could be given to someone else
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Asking "who is logged in?" is what renews the cookie when needed.
  // Don't put other code between createServerClient and this line.
  await supabase.auth.getUser();

  return response;
}

// Only admin addresses: the public site doesn't use logins, so it stays fast.
// "/admin/:path*" also matches "/admin" itself.
export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
