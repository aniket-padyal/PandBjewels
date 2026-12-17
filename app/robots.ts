// /robots.txt: tells search engines what they may visit, and where the
// sitemap is. The admin panel, the admin API and the inquiry basket (it's
// different for every visitor) are left out.
// This is a polite request, not a lock: the admin is protected by the login.
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/basket"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
