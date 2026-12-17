// Reading products from Supabase. Server-only: uses the server Supabase client.
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { cleanSearchText } from "@/lib/catalogue-filters";
import type {
  CatalogueFilters,
  CatalogueProduct,
  Category,
  FilterOptions,
  Product,
  ProductDetail,
  ProductImage,
} from "@/types/product";

// The shape Supabase sends back for the query below:
// a product row + its category + ALL its images.
type ProductRow = Product & {
  category: Pick<Category, "name" | "slug" | "sort_order">;
  images: Pick<ProductImage, "image_url" | "alt_text" | "sort_order">[];
};

// Published products matching the filters.
// categoryId: the id for filters.category (the page looks it up), or null for all categories.
// Throws on a database error, so the page's error.tsx can show a message.
export async function getPublishedProducts(
  filters: CatalogueFilters,
  categoryId: number | null,
): Promise<CatalogueProduct[]> {
  const supabase = await createClient();

  // One request, three tables. Supabase follows the links between tables:
  //   category:categories(...)    → products.category_id points to categories
  //   images:product_images(...)  → product_images.product_id points to products
  // "category:" and "images:" just rename the fields in the result.
  let query = supabase
    .from("products")
    .select(
      `*,
       category:categories(name, slug, sort_order),
       images:product_images(image_url, alt_text, sort_order)`,
    )
    // RLS already hides unpublished products from the public.
    // We filter anyway, so the intent is clear in the code too.
    .eq("is_published", true);

  // Each filter below is added only when it's used.
  const search = cleanSearchText(filters.q);
  if (search) {
    // ilike = "contains, ignoring upper/lower case". % means "anything here".
    // .or() matches if the name, the design code OR the material contains the text.
    query = query.or(
      `name.ilike.%${search}%,product_code.ilike.%${search}%,material.ilike.%${search}%`,
    );
  }
  if (categoryId !== null) {
    query = query.eq("category_id", categoryId);
  }
  if (filters.material) {
    query = query.eq("material", filters.material);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Could not load products: ${error.message}`);
  }

  // Supabase doesn't know our table types (we haven't generated them),
  // so we tell TypeScript what the rows look like. ProductRow matches the select above.
  const rows = (data ?? []) as ProductRow[];

  return sortRows(rows, filters.sort).map(toCatalogueProduct);
}

// A database row → the shape the product cards use
function toCatalogueProduct({ category, images, ...product }: ProductRow): CatalogueProduct {
  // Main photo = the image with the lowest sort_order (0 = main).
  const main = [...images].sort((a, b) => a.sort_order - b.sort_order)[0];

  return {
    ...product,
    category: { name: category.name, slug: category.slug },
    mainImage: main ? { image_url: main.image_url, alt_text: main.alt_text } : null,
  };
}

// ---------- Homepage and sitemap (Step 17) ----------
// These use the cookie-free public connection, so those pages can be built
// once and kept ready (see lib/supabase/public.ts).

const CARD_COLUMNS = `*,
  category:categories(name, slug, sort_order),
  images:product_images(image_url, alt_text, sort_order)`;

// The newest published products, for "New arrivals" on the homepage
export async function getNewestProducts(limit: number): Promise<CatalogueProduct[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(CARD_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Could not load new arrivals: ${error.message}`);
  return ((data ?? []) as ProductRow[]).map(toCatalogueProduct);
}

export type CategoryShowcase = {
  slug: string;
  name: string;
  image: { image_url: string; alt_text: string | null };
};

// "Shop by category" on the homepage: each category with the main photo of
// its newest published product. Categories without any photo are left out.
export async function getCategoryShowcase(): Promise<CategoryShowcase[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(CARD_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(500); // plenty for a catalogue; the newest come first

  if (error) throw new Error(`Could not load categories: ${error.message}`);

  // Keep the first (newest) product with a photo for each category
  const byCategory = new Map<string, { showcase: CategoryShowcase; order: number }>();
  for (const row of (data ?? []) as ProductRow[]) {
    const { mainImage, category } = toCatalogueProduct(row);
    if (!mainImage || byCategory.has(category.slug)) continue;
    byCategory.set(category.slug, {
      showcase: { slug: category.slug, name: category.name, image: mainImage },
      order: row.category.sort_order,
    });
  }

  // In the owner's category order (the same as the catalogue)
  return [...byCategory.values()].sort((a, b) => a.order - b.order).map((entry) => entry.showcase);
}

// Every published product's address, for the sitemap
export async function getSitemapProducts(): Promise<Pick<Product, "slug" | "created_at">[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("slug, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) throw new Error(`Could not load products for the sitemap: ${error.message}`);
  return (data ?? []) as Pick<Product, "slug" | "created_at">[];
}

// Sorting happens here (not in the database) because "default" sorts by the
// CATEGORY's order, which lives in another table. The catalogue is small,
// so this is fast.
function sortRows(rows: ProductRow[], sort: CatalogueFilters["sort"]): ProductRow[] {
  const byDefault = (a: ProductRow, b: ProductRow) =>
    a.category.sort_order - b.category.sort_order || a.name.localeCompare(b.name);

  // "Contact for price" products have no price: always put them at the end.
  const priceOrLast = (paise: number | null, ascending: boolean) =>
    paise === null ? Infinity : ascending ? paise : -paise;

  return [...rows].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return (
          priceOrLast(a.price_min_paise, true) - priceOrLast(b.price_min_paise, true) ||
          byDefault(a, b)
        );
      case "price-desc":
        return (
          priceOrLast(a.price_max_paise, false) - priceOrLast(b.price_max_paise, false) ||
          byDefault(a, b)
        );
      case "newest":
        // ISO dates sort correctly as text; newest first
        return b.created_at.localeCompare(a.created_at) || byDefault(a, b);
      default:
        return byDefault(a, b);
    }
  });
}

// The shape Supabase sends back for the detail query below
type ProductDetailRow = Product & {
  category: Pick<Category, "name" | "slug">;
  images: Pick<ProductImage, "id" | "image_url" | "alt_text" | "sort_order">[];
};

// One published product by its URL slug, e.g. "necklace-design-01".
// Returns null when there's no such product, or it's hidden (RLS doesn't return drafts).
//
// cache() = if the page AND the tab title (generateMetadata) both ask for the
// same slug during one visit, Supabase is only asked once.
export const getPublishedProductBySlug = cache(
  async (slug: string): Promise<ProductDetail | null> => {
    // Same rule as the database. Anything else can't be a real product,
    // so don't bother the database with it.
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      return null;
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("products")
      .select(
        `*,
         category:categories(name, slug),
         images:product_images(id, image_url, alt_text, sort_order)`,
      )
      .eq("slug", slug)
      .eq("is_published", true)
      // maybeSingle = "I expect 0 or 1 rows": gives null instead of an error when there's none
      .maybeSingle();

    if (error) {
      throw new Error(`Could not load product: ${error.message}`);
    }
    if (!data) {
      return null;
    }

    const { images, ...product } = data as ProductDetailRow;

    return {
      ...product,
      // Main photo (sort_order 0) first, then the rest in order
      images: [...images]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(({ id, image_url, alt_text }) => ({ id, image_url, alt_text })),
    };
  },
);

// The product facts an inquiry needs, for the given ids.
// Only PUBLISHED products come back (RLS hides the rest), so a missing id
// means the product is hidden or deleted. Used when an inquiry is sent.
export type InquiryProduct = Pick<
  Product,
  | "id"
  | "name"
  | "product_code"
  | "moq"
  | "lot_size"
  | "price_min_paise"
  | "price_max_paise"
  | "contact_for_price"
>;

export async function getPublishedProductsByIds(ids: number[]): Promise<InquiryProduct[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, name, product_code, moq, lot_size, price_min_paise, price_max_paise, contact_for_price")
    .in("id", ids)
    .eq("is_published", true);

  if (error) {
    throw new Error(`Could not load products: ${error.message}`);
  }
  return (data ?? []) as InquiryProduct[];
}

// What the filter dropdowns can offer: all categories, and every material
// that a published product uses (each value once, A–Z).
export async function getFilterOptions(): Promise<FilterOptions> {
  const supabase = await createClient();

  // Both requests at the same time, instead of one after the other
  const [categoriesResult, materialsResult] = await Promise.all([
    supabase.from("categories").select("id, name, slug").order("sort_order"),
    supabase
      .from("products")
      .select("material")
      .eq("is_published", true)
      .not("material", "is", null),
  ]);

  if (categoriesResult.error) {
    throw new Error(`Could not load categories: ${categoriesResult.error.message}`);
  }
  if (materialsResult.error) {
    throw new Error(`Could not load materials: ${materialsResult.error.message}`);
  }

  const categories = categoriesResult.data as FilterOptions["categories"];
  const materialRows = materialsResult.data as Pick<Product, "material">[];

  // new Set(...) removes duplicates
  const materials = [
    ...new Set(materialRows.map((row) => row.material).filter((m): m is string => !!m)),
  ].sort((a, b) => a.localeCompare(b));

  return { categories, materials };
}
