// Reading products from Supabase. Server-only: uses the server Supabase client.
import { createClient } from "@/lib/supabase/server";
import type { CatalogueProduct, Category, Product, ProductImage } from "@/types/product";

// The shape Supabase sends back for the query below:
// a product row + its category + ALL its images.
type ProductRow = Product & {
  category: Pick<Category, "name" | "slug" | "sort_order">;
  images: Pick<ProductImage, "image_url" | "alt_text" | "sort_order">[];
};

// All published products, sorted by category order, then by name.
// Throws on a database error, so the page's error.tsx can show a message.
export async function getPublishedProducts(): Promise<CatalogueProduct[]> {
  const supabase = await createClient();

  // One request, three tables. Supabase follows the links between tables:
  //   category:categories(...)    → products.category_id points to categories
  //   images:product_images(...)  → product_images.product_id points to products
  // "category:" and "images:" just rename the fields in the result.
  const { data, error } = await supabase
    .from("products")
    .select(
      `*,
       category:categories(name, slug, sort_order),
       images:product_images(image_url, alt_text, sort_order)`,
    )
    // RLS already hides unpublished products from the public.
    // We filter anyway, so the intent is clear in the code too.
    .eq("is_published", true);

  if (error) {
    throw new Error(`Could not load products: ${error.message}`);
  }

  // Supabase doesn't know our table types (we haven't generated them),
  // so we tell TypeScript what the rows look like. ProductRow matches the select above.
  const rows = (data ?? []) as ProductRow[];

  return rows
    .sort(
      (a, b) =>
        a.category.sort_order - b.category.sort_order ||
        a.name.localeCompare(b.name),
    )
    .map(({ category, images, ...product }) => {
      // Main photo = the image with the lowest sort_order (0 = main).
      const main = [...images].sort((a, b) => a.sort_order - b.sort_order)[0];

      return {
        ...product,
        category: { name: category.name, slug: category.slug },
        mainImage: main ? { image_url: main.image_url, alt_text: main.alt_text } : null,
      };
    });
}
