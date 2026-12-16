// The admin list of ALL products (hidden ones too): photo, name, code,
// category, price, Published/Hidden label, Edit and Hide/Show buttons.
import Image from "next/image";
import Link from "next/link";
import { setProductPublished } from "@/app/admin/(protected)/products/actions";
import { formatPriceRange } from "@/lib/format";
import type { AdminProductRow } from "@/types/admin-product";

type Props = {
  products: AdminProductRow[];
};

const SMALL_BUTTON =
  "cursor-pointer rounded border border-gray-300 dark:border-white/20 px-3 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-white/10";

const ProductList = ({ products }: Props) => {
  if (products.length === 0) {
    return <p className="py-12 text-center text-gray-600 dark:text-gray-400">No products yet.</p>;
  }

  return (
    <ul className="divide-y divide-gray-200 dark:divide-white/10 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16]">
      {products.map((product) => (
        <li key={product.id} className="flex flex-wrap items-center gap-4 p-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-gray-100 dark:bg-white/5">
            {product.mainImageUrl ? (
              <Image src={product.mainImageUrl} alt="" fill sizes="56px" className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-[10px] text-gray-400">
                No photo
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {product.name}
              {product.product_code && (
                <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                  {product.product_code}
                </span>
              )}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {product.category.name} ·{" "}
              {formatPriceRange(product.price_min_paise, product.price_max_paise, product.contact_for_price)}{" "}
              · MOQ {product.moq}
            </p>
          </div>

          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              product.is_published
                ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                : "bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300"
            }`}
          >
            {product.is_published ? "Published" : "Hidden"}
          </span>

          <div className="flex gap-2">
            <Link href={`/admin/products/${product.id}`} className={SMALL_BUTTON}>
              Edit
            </Link>
            {/* .bind fills in which product and what to do; the action checks admin again */}
            <form action={setProductPublished.bind(null, product.id, !product.is_published)}>
              <button type="submit" className={SMALL_BUTTON}>
                {product.is_published ? "Hide" : "Show"}
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default ProductList;
