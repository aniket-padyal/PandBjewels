// /admin/products/<id>: edit one product (hidden ones too), or delete it
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import ProductForm from "@/components/admin/ProductForm";
import ProductImages from "@/components/admin/ProductImages";
import {
  getProductForAdmin,
  getProductFormOptions,
  getProductImagesForAdmin,
} from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth/admin";
import { productToFormValues } from "@/lib/product-validation";
import { updateProduct } from "../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
};

export default async function EditProductPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const { created } = await searchParams;

  // Only whole numbers can be product ids
  const productId = /^\d{1,12}$/.test(id) ? Number(id) : null;
  if (!productId) notFound();

  const [product, { categories, materials }, images] = await Promise.all([
    getProductForAdmin(productId),
    getProductFormOptions(),
    getProductImagesForAdmin(productId),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
        ← Products
      </Link>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">{product.name}</h1>
        {product.is_published && (
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="text-sm underline hover:text-gray-600 dark:hover:text-gray-300"
          >
            View on website ↗
          </Link>
        )}
      </div>

      {created && (
        <p role="status" className="mt-4 rounded bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          Product added. {product.is_published ? "It's live on the website." : "It's hidden until you tick Published."}
        </p>
      )}

      <div className="mt-6 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5 sm:p-8">
        <ProductImages productId={product.id} productName={product.name} images={images} />
      </div>

      <div className="mt-6 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5 sm:p-8">
        {/* key: a fresh form when switching between products */}
        <ProductForm
          key={product.id}
          mode="edit"
          action={updateProduct.bind(null, product.id)}
          initialValues={productToFormValues(product)}
          categories={categories}
          materials={materials}
        />
      </div>

      <section className="mt-10 rounded-lg border border-red-700/30 dark:border-red-400/30 p-5">
        <h2 className="font-bold">Delete product</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Removes it for good, with its photos. Old inquiries keep the product&apos;s name.
          To take it off the website for now, untick &quot;Published&quot; instead.
        </p>
        <div className="mt-4">
          <DeleteProductButton productId={product.id} productName={product.name} />
        </div>
      </section>
    </>
  );
}
