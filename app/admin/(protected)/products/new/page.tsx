// /admin/products/new: add a product
import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { getProductFormOptions } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth/admin";
import { EMPTY_PRODUCT_VALUES } from "@/lib/product-validation";
import { createProduct } from "../actions";

export default async function NewProductPage() {
  await requireAdmin();
  const { categories, materials } = await getProductFormOptions();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
        ← Products
      </Link>
      <h1 className="mt-1 text-3xl">Add product</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        After saving you can add photos on the next page.
      </p>

      <div className="mt-8 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5 sm:p-8">
        <ProductForm
          mode="create"
          action={createProduct}
          initialValues={EMPTY_PRODUCT_VALUES}
          categories={categories}
          materials={materials}
        />
      </div>
    </>
  );
}
