// The catalogue grid: 2 columns on phones, then the same auto-fit grid
// the old demo card used (more columns as the screen gets wider).
import ProductCard from "@/components/products/ProductCard";
import type { CatalogueProduct } from "@/types/product";

type Props = {
  products: CatalogueProduct[];
  emptyMessage?: string; // shown when there are no products
  // How many of the first cards load their photo first (the catalogue:
  // the top row on a phone). 0 = none, e.g. further down the homepage.
  preloadCount?: number;
};

// Shared with app/products/loading.tsx so the skeleton has the same layout.
export const GRID_CLASSES =
  "grid gap-4 sm:gap-8 grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] xl:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] p-4 sm:p-8";

const ProductGrid = ({
  products,
  emptyMessage = "No products yet. Please check back soon.",
  preloadCount = 0,
}: Props) => {
  if (products.length === 0) {
    return <p className="p-8 text-center text-gray-500 dark:text-gray-400">{emptyMessage}</p>;
  }

  return (
    <div className={GRID_CLASSES}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} preload={i < preloadCount} />
      ))}
    </div>
  );
};

export default ProductGrid;
