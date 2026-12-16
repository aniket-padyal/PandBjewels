// The text side of the product page: name, price, MOQ, lot size, material, description.
import AddToBasketButton from "@/components/basket/AddToBasketButton";
import InquireNowButton from "@/components/basket/InquireNowButton";
import WhatsAppButton from "@/components/products/WhatsAppButton";
import { formatPriceRange } from "@/lib/format";
import type { ProductDetail } from "@/types/product";

type Props = {
  product: ProductDetail;
};

const ProductDetails = ({ product }: Props) => {
  const price = formatPriceRange(
    product.price_min_paise,
    product.price_max_paise,
    product.contact_for_price,
  );

  // The small facts table. Rows with no value (e.g. no material) are left out.
  const facts = [
    { label: "Minimum order (MOQ)", value: `${product.moq} pieces` },
    { label: "Lot size", value: `${product.lot_size} pieces per lot` },
    { label: "Material", value: product.material },
    { label: "Design code", value: product.product_code },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {product.category.name}
      </p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{product.name}</h1>

      <p className="mt-4 text-2xl">{price}</p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Wholesale price per piece</p>

      {/* Ways to ask about this product. Phones: stacked, full width. Laptops: in a row. */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <InquireNowButton product={product} />
        <AddToBasketButton product={product} />
      </div>
      <div className="mt-3">
        <WhatsAppButton product={product} />
      </div>

      <dl className="mt-6 divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10">
        {facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-gray-600 dark:text-gray-400">{fact.label}</dt>
            <dd className="text-right font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {product.description && (
        <div className="mt-6">
          <h2 className="text-lg font-bold">Description</h2>
          {/* whitespace-pre-line keeps the line breaks the owner typed */}
          <p className="mt-2 whitespace-pre-line text-gray-700 dark:text-gray-300">{product.description}</p>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
