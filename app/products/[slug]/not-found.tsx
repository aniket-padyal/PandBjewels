// Shown when page.tsx calls notFound(): the product doesn't exist or is hidden.
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="px-4 sm:px-8 py-16 text-center">
      <h1 className="text-3xl sm:text-4xl">Product not found</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        This product may have been removed or the link may be wrong.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
      >
        Back to catalogue
      </Link>
    </section>
  );
}
