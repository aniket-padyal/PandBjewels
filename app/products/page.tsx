// /products: the catalogue. Runs on the SERVER: it reads the filters from
// the URL, fetches matching products from Supabase and sends finished HTML.
import type { Metadata } from "next";
import CatalogueFilters from "@/components/products/CatalogueFilters";
import ProductGrid from "@/components/products/ProductGrid";
import { hasActiveFilters, parseCatalogueFilters, type RawSearchParams } from "@/lib/catalogue-filters";
import { getFilterOptions, getPublishedProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Catalogue | Ani-e&i",
};

type Props = {
  // The URL values, e.g. ?category=necklace → { category: "necklace" }
  searchParams: Promise<RawSearchParams>;
};

export default async function ProductsPage({ searchParams }: Props) {
  // Check and clean the URL values first: never trust them as-is
  const filters = parseCatalogueFilters(await searchParams);

  // If anything below throws (database problem), error.tsx is shown instead.
  const options = await getFilterOptions();

  // The URL has the category SLUG ("necklace"); the products table stores its id.
  const category = options.categories.find((c) => c.slug === filters.category);

  // Unknown category in the URL → simply no products (no need to ask the database)
  const products =
    filters.category && !category
      ? []
      : await getPublishedProducts(filters, category?.id ?? null);

  const filtered = hasActiveFilters(filters);

  return (
    <section>
      <div className="px-4 sm:px-8">
        <h1 className="text-4xl sm:text-5xl">Catalogue</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Wholesale prices per piece. Minimum order quantity (MOQ) applies.
        </p>
      </div>

      <CatalogueFilters filters={filters} options={options} />

      <p className="px-4 sm:px-8 text-sm text-gray-600 dark:text-gray-400">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>

      <ProductGrid
        products={products}
        emptyMessage={
          filtered
            ? "No products match your filters. Try a different search or clear the filters."
            : undefined
        }
      />
    </section>
  );
}
