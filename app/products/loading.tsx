// Shown automatically by Next.js while page.tsx is still loading the products.
// Grey "skeleton" boxes in the same grid layout as the real cards.
import { GRID_CLASSES } from "@/components/products/ProductGrid";

export default function Loading() {
  return (
    <section aria-busy="true" aria-label="Loading products">
      <div className="px-4 sm:px-8">
        <h1 className="text-4xl sm:text-5xl">Catalogue</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Loading products…</p>
      </div>

      <div className={GRID_CLASSES}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-square rounded bg-gray-200 dark:bg-white/10" />
            <div className="mt-3 h-4 w-3/4 rounded bg-gray-200 dark:bg-white/10" />
            <div className="mt-2 h-4 w-1/2 rounded bg-gray-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
    </section>
  );
}
