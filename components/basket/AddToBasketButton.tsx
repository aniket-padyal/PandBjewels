"use client"; // Runs in the browser: it reads and changes the basket in localStorage

// "Add to inquiry basket" button on the product page.
// Once the product is in the basket, it shows "In your basket" + a link to the basket.
import Link from "next/link";
import { addToBasket } from "@/lib/basket";
import { useBasket } from "@/lib/use-basket";
import type { ProductDetail } from "@/types/product";

type Props = {
  product: ProductDetail;
};

// Outline style (second choice): "Inquire now" next to it is the filled, main button
const BUTTON =
  "inline-flex items-center justify-center rounded border border-gray-900 px-6 py-3 text-gray-900 hover:bg-gray-900 hover:text-white dark:border-[#E8E2D0] dark:text-[#E8E2D0] dark:hover:bg-[#E8E2D0] dark:hover:text-gray-900 transition-colors";

const AddToBasketButton = ({ product }: Props) => {
  const { items, isLoaded } = useBasket();
  const inBasket = items.find((item) => item.productId === product.id);

  if (inBasket) {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/basket" className={BUTTON}>
          View basket
        </Link>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          ✓ In your basket ({inBasket.quantity} pcs)
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => addToBasket(product)}
      // Disabled for a moment while the page loads (saved basket not read yet)
      disabled={!isLoaded}
      className={`${BUTTON} w-full sm:w-auto cursor-pointer disabled:cursor-wait disabled:opacity-60`}
    >
      Add to inquiry basket
    </button>
  );
};

export default AddToBasketButton;
