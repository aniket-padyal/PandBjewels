// /sitemap.xml: the list of every public page, for Google and other search
// engines. Next.js turns this list into the XML file.
// Products come from the database, so new products appear automatically.
import type { MetadataRoute } from "next";
import { getSitemapProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site";

// Build it again at most once an hour
export const revalidate = 3600;

const STATIC_PAGES = ["", "/products", "/about", "/how-to-order", "/sample-policy", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "" || path === "/products" ? "daily" : "monthly",
    priority: path === "" ? 1 : path === "/products" ? 0.9 : 0.5,
  }));

  // If the database can't be reached, still send the fixed pages
  let products: Awaited<ReturnType<typeof getSitemapProducts>> = [];
  try {
    products = await getSitemapProducts();
  } catch (error) {
    console.error("Sitemap: products not added", error instanceof Error ? error.message : error);
  }

  return [
    ...pages,
    ...products.map((product) => ({
      url: `${SITE_URL}/products/${product.slug}`,
      lastModified: new Date(product.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
