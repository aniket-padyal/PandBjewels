// Reading products for the ADMIN panel. SERVER ONLY.
// Uses the logged-in admin's own connection: the database rules from
// 006_admin_product_rules.sql let admins see hidden products too.
// Pages using this must call requireAdmin() first.
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { AdminProductRow } from "@/types/admin-product";
import type { Category, Product, ProductImage } from "@/types/product";

type ListRow = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "product_code"
  | "moq"
  | "lot_size"
  | "price_min_paise"
  | "price_max_paise"
  | "contact_for_price"
  | "is_published"
> & {
  category: Pick<Category, "name">;
  images: Pick<ProductImage, "image_url" | "sort_order">[];
};

// All products, hidden ones too, newest first
export async function getAllProductsForAdmin(): Promise<AdminProductRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, product_code, moq, lot_size, price_min_paise, price_max_paise,
       contact_for_price, is_published,
       category:categories(name),
       images:product_images(image_url, sort_order)`,
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load products: ${error.message}`);

  // Supabase doesn't know our table links (no generated types), so it guesses
  // `category` is a list. A product has exactly ONE category, so it's really
  // one object: "as unknown as" tells TypeScript the real shape.
  return ((data ?? []) as unknown as ListRow[]).map(({ images, ...product }) => {
    const main = [...images].sort((a, b) => a.sort_order - b.sort_order)[0];
    return { ...product, mainImageUrl: main?.image_url ?? null };
  });
}

// One product by id (hidden ones too), or null if there's none
export async function getProductForAdmin(id: number): Promise<Product | null> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();

  if (error) throw new Error(`Could not load product: ${error.message}`);
  return (data as Product | null) ?? null;
}

// A product's photos, main photo (lowest sort_order) first
export async function getProductImagesForAdmin(
  productId: number,
): Promise<Pick<ProductImage, "id" | "image_url" | "sort_order">[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("product_images")
    .select("id, image_url, sort_order")
    .eq("product_id", productId)
    .order("sort_order")
    .order("id");

  if (error) throw new Error(`Could not load photos: ${error.message}`);
  return (data ?? []) as Pick<ProductImage, "id" | "image_url" | "sort_order">[];
}

// For the form: all categories, and every material already used (as suggestions)
export async function getProductFormOptions(): Promise<{
  categories: Pick<Category, "id" | "name">[];
  materials: string[];
}> {
  const supabase = await createClient();

  const [categoriesResult, materialsResult] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase.from("products").select("material").not("material", "is", null),
  ]);

  if (categoriesResult.error) {
    throw new Error(`Could not load categories: ${categoriesResult.error.message}`);
  }
  if (materialsResult.error) {
    throw new Error(`Could not load materials: ${materialsResult.error.message}`);
  }

  const materials = [
    ...new Set(
      (materialsResult.data as Pick<Product, "material">[])
        .map((row) => row.material)
        .filter((m): m is string => !!m),
    ),
  ].sort((a, b) => a.localeCompare(b));

  return { categories: categoriesResult.data as Pick<Category, "id" | "name">[], materials };
}
