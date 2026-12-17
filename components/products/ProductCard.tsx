// One product in the catalogue grid.
// Same look as the old demo card (components/common/ProductCard.tsx):
// image that shrinks a little on hover, bold name, price line below.
// The whole card is a link to the product's page (/products/<slug>).
import Image from "next/image";
import Link from "next/link";
import { formatPriceRange } from "@/lib/format";
import type { CatalogueProduct } from "@/types/product";

type Props = {
  product: CatalogueProduct;
  // true for the first cards, which are visible straight away: their photo
  // downloads first instead of waiting (faster first screen on phones)
  preload?: boolean;
};

const ProductCard = ({ product, preload = false }: Props) => {
  const price = formatPriceRange(
    product.price_min_paise,
    product.price_max_paise,
    product.contact_for_price,
  );

  return (
    <Link href={`/products/${product.slug}`} className="product w-full flex flex-col">
      {/* image: square box, photo fills it. next/image resizes the photo and
          lazy-loads it (only downloads when it's about to scroll into view). */}
      <div className="relative aspect-square overflow-hidden rounded bg-gray-100 dark:bg-white/5">
        {product.mainImage ? (
          <Image
            className="object-cover transition-transform duration-400 ease-out hover:scale-95"
            src={product.mainImage.image_url}
            alt={product.mainImage.alt_text ?? product.name}
            fill
            preload={preload}
            // Roughly how wide the card is at each screen size,
            // so phones download small photos instead of big ones.
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400 dark:text-gray-500">
            Photo coming soon
          </div>
        )}
      </div>

      {/* information */}
      <div className="p-2">
        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {product.category.name}
        </p>
        <p className="text-base sm:text-lg font-bold mb-1">{product.name}</p>
        <p className="text-base sm:text-lg">{price}</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          MOQ {product.moq} pcs · Lot of {product.lot_size}
        </p>
      </div>
    </Link>
  );
};

export default ProductCard;
