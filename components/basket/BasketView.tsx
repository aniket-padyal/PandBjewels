"use client"; // Runs in the browser: the basket lives in localStorage

// The /basket page content: one row per product, total pieces, Clear basket,
// and the inquiry form under it.
// Four states: loading (saved basket not read yet), empty, the list + form,
// and "sent" (thank-you message after the inquiry was saved).
import { useState } from "react";
import Link from "next/link";
import BasketItemRow from "@/components/basket/BasketItemRow";
import InquiryForm from "@/components/basket/InquiryForm";
import InquirySent from "@/components/basket/InquirySent";
import { clearBasket } from "@/lib/basket";
import { useBasket } from "@/lib/use-basket";

const BasketView = () => {
  const { items, isLoaded } = useBasket();
  // After sending: { inquiryNumber } (the number can be null, see InquirySent).
  // null = not sent yet.
  const [sent, setSent] = useState<{ inquiryNumber: number | null } | null>(null);

  // Checked first: sending empties the basket, but we want "Thank you", not "empty"
  if (sent !== null) {
    return <InquirySent inquiryNumber={sent.inquiryNumber} />;
  }

  // Loading: grey placeholder rows (only visible for a split second)
  if (!isLoaded) {
    return (
      <div aria-hidden="true" className="mt-6 space-y-5">
        {[1, 2].map((row) => (
          <div key={row} className="flex animate-pulse gap-4">
            <div className="h-20 w-20 rounded bg-gray-200 dark:bg-white/10 sm:h-24 sm:w-24" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-white/10" />
              <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-600 dark:text-gray-400">Your inquiry basket is empty.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
        >
          Browse the catalogue
        </Link>
      </div>
    );
  }

  const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);

  const onClear = () => {
    // A simple "are you sure?" so one mis-tap doesn't empty the whole basket
    if (window.confirm("Remove all products from your inquiry basket?")) clearBasket();
  };

  return (
    <div className="mt-4">
      <ul className="divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10">
        {items.map((item) => (
          <BasketItemRow key={item.productId} item={item} />
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p>
          {items.length} {items.length === 1 ? "product" : "products"} ·{" "}
          <span className="font-bold">{totalPieces.toLocaleString("en-IN")} pieces</span>
        </p>
        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer text-sm text-gray-500 dark:text-gray-400 underline hover:text-gray-900 dark:hover:text-[#E8E2D0]"
        >
          Clear basket
        </button>
      </div>

      <InquiryForm items={items} onSent={(inquiryNumber) => setSent({ inquiryNumber })} />
    </div>
  );
};

export default BasketView;
