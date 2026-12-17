// "New arrivals" on the homepage: the newest published products, with the
// same cards as the catalogue. The owner updates it just by adding products
// in the admin panel.
import Link from "next/link";
import ProductGrid from "@/components/products/ProductGrid";
import type { CatalogueProduct } from "@/types/product";

type Props = {
  products: CatalogueProduct[];
};

const NewArrival = ({ products }: Props) => {
  // No products yet → hide the section instead of an empty box
  if (products.length === 0) return null;

  return (
    <section className="py-16">
      <h2 className="font-(family-name:--heading-font) text-center text-3xl">New arrivals</h2>
      <p className="mt-2 px-4 text-center text-gray-600 dark:text-gray-400">
        The latest designs, ready for wholesale orders.
      </p>

      <ProductGrid products={products} />

      <div className="text-center">
        <Link
          href="/products"
          className="inline-block rounded bg-gray-900 px-6 py-3 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
        >
          See the full catalogue
        </Link>
      </div>
    </section>
  );
};

export default NewArrival;
