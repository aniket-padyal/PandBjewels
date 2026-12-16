"use client"; // Runs in the browser: the quantity box and buttons change the basket

// One product in the basket: photo, name, price, quantity box with − / +, Remove.
import Image from "next/image";
import Link from "next/link";
import { removeFromBasket, setQuantity } from "@/lib/basket";
import { maxQuantity } from "@/lib/quantity";
import { formatPriceRange } from "@/lib/format";
import type { BasketItem } from "@/types/basket";

type Props = {
  item: BasketItem;
};

const STEP_BUTTON =
  "h-10 w-10 cursor-pointer text-lg hover:bg-gray-100 dark:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

const BasketItemRow = ({ item }: Props) => {
  const price = formatPriceRange(item.priceMinPaise, item.priceMaxPaise, item.contactForPrice);
  const highest = maxQuantity(item.moq, item.lotSize);
  const inputId = `quantity-${item.productId}`;

  // Typed quantities are saved when the box loses focus (or Enter is pressed),
  // not on every key press: otherwise typing "120" would jump to the MOQ at "1".
  const saveTyped = (input: HTMLInputElement) => {
    const saved = setQuantity(item.productId, Number(input.value));
    // Show the corrected number (e.g. typed 55 → 60)
    if (saved !== null) input.value = String(saved);
  };

  return (
    <li className="flex gap-4 py-5">
      <Link
        href={`/products/${item.slug}`}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-gray-100 dark:bg-white/5 sm:h-24 sm:w-24"
      >
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.name} fill sizes="96px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-center text-xs text-gray-400 dark:text-gray-500">
            No photo
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/products/${item.slug}`} className="font-bold hover:underline">
            {item.name}
          </Link>
          <button
            type="button"
            onClick={() => removeFromBasket(item.productId)}
            className="shrink-0 cursor-pointer text-sm text-gray-500 dark:text-gray-400 underline hover:text-gray-900 dark:hover:text-[#E8E2D0]"
          >
            Remove
          </button>
        </div>
        <p className="text-sm">{price}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          MOQ {item.moq} pcs · Lot of {item.lotSize}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor={inputId} className="text-sm text-gray-600 dark:text-gray-400">
            Quantity (pcs)
          </label>
          <div className="flex items-center rounded border border-gray-300 dark:border-white/20">
            <button
              type="button"
              aria-label={`One lot less of ${item.name}`}
              onClick={() => setQuantity(item.productId, item.quantity - item.lotSize)}
              disabled={item.quantity <= item.moq}
              className={STEP_BUTTON}
            >
              −
            </button>
            {/* key={item.quantity}: when − / + change the quantity, the box is
                re-created with the new number (defaultValue only applies once). */}
            <input
              key={item.quantity}
              id={inputId}
              type="number"
              inputMode="numeric"
              min={item.moq}
              max={highest}
              step={item.lotSize}
              defaultValue={item.quantity}
              onBlur={(event) => saveTyped(event.currentTarget)}
              onKeyDown={(event) => {
                if (event.key === "Enter") saveTyped(event.currentTarget);
              }}
              className="h-10 w-24 border-x border-gray-300 dark:border-white/20 bg-transparent text-center outline-none"
            />
            <button
              type="button"
              aria-label={`One lot more of ${item.name}`}
              onClick={() => setQuantity(item.productId, item.quantity + item.lotSize)}
              disabled={item.quantity >= highest}
              className={STEP_BUTTON}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </li>
  );
};

export default BasketItemRow;
