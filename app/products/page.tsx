// /products: the catalogue. Runs on the SERVER: it fetches the products
// from Supabase and sends finished HTML to the browser.
import type { Metadata } from "next";
import ProductGrid from "@/components/products/ProductGrid";
import { getPublishedProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Catalogue | Ani-e&i",
};

export default async function ProductsPage() {
  // If this throws (database problem), error.tsx is shown instead.
  const products = await getPublishedProducts();

  return (
    <section>
      <div className="px-4 sm:px-8">
        <h1 className="text-4xl sm:text-5xl">Catalogue</h1>
        <p className="mt-2 text-gray-600">
          Wholesale prices per piece. Minimum order quantity (MOQ) applies.
        </p>
      </div>

      <ProductGrid products={products} />
    </section>
  );
}
