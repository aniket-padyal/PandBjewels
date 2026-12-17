// /basket: the inquiry basket. The list itself (BasketView) runs in the browser,
// because the basket is saved in the browser's localStorage, not in the database.
import type { Metadata } from "next";
import BasketView from "@/components/basket/BasketView";

// Each visitor's basket is different, so search engines shouldn't list it
export const metadata: Metadata = {
  title: "Inquiry basket",
  robots: { index: false, follow: true },
};

export default function BasketPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-8">
      <h1 className="text-4xl sm:text-5xl">Inquiry basket</h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Set how many pieces you need of each design. Quantities start at the minimum order
        (MOQ) and go up one lot at a time.
      </p>
      <BasketView />
    </section>
  );
}
