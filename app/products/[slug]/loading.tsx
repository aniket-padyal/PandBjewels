// Shown automatically by Next.js while a product page is loading.
// Grey "skeleton" boxes in the same layout as the real page.
export default function Loading() {
  return (
    <section className="px-4 sm:px-8" aria-busy="true" aria-label="Loading product">
      <div className="h-4 w-36 rounded bg-gray-200 dark:bg-white/10" />

      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12 animate-pulse">
        <div className="aspect-square rounded bg-gray-200 dark:bg-white/10" />

        <div>
          <div className="h-3 w-24 rounded bg-gray-200 dark:bg-white/10" />
          <div className="mt-3 h-10 w-3/4 rounded bg-gray-200 dark:bg-white/10" />
          <div className="mt-6 h-7 w-1/2 rounded bg-gray-200 dark:bg-white/10" />
          <div className="mt-8 space-y-4">
            <div className="h-4 rounded bg-gray-200 dark:bg-white/10" />
            <div className="h-4 rounded bg-gray-200 dark:bg-white/10" />
            <div className="h-4 rounded bg-gray-200 dark:bg-white/10" />
          </div>
        </div>
      </div>
    </section>
  );
}
