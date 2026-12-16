// /admin/products: all products, hidden ones too
import Link from "next/link";
import ProductList from "@/components/admin/ProductList";
import { getAllProductsForAdmin } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth/admin";

type Props = {
  searchParams: Promise<{ deleted?: string }>;
};

export default async function AdminProductsPage({ searchParams }: Props) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const products = await getAllProductsForAdmin();
  const hiddenCount = products.filter((p) => !p.is_published).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
            ← Admin
          </Link>
          <h1 className="mt-1 text-3xl">Products</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {products.length} products · {hiddenCount} hidden
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
        >
          + Add product
        </Link>
      </div>

      {deleted && (
        <p role="status" className="mt-6 rounded bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          The product was deleted.
        </p>
      )}

      <div className="mt-6">
        <ProductList products={products} />
      </div>
    </>
  );
}
