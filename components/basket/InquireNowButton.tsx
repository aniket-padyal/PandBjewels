"use client"; // Runs in the browser: it changes the basket and moves to another page

// "Inquire now" on the product page: the fast way to ask about ONE product.
// It puts the product in the basket (at its MOQ, unless it's already there)
// and jumps straight to the inquiry form on /basket.
import { useRouter } from "next/navigation";
import { addToBasket } from "@/lib/basket";
import { useBasket } from "@/lib/use-basket";
import type { ProductDetail } from "@/types/product";

type Props = {
  product: ProductDetail;
};

const InquireNowButton = ({ product }: Props) => {
  const router = useRouter();
  const { isLoaded } = useBasket();

  const inquireNow = () => {
    addToBasket(product); // does nothing if it's already in the basket (keeps its quantity)
    // #send-inquiry = the form's id: InquiryForm scrolls there and puts the cursor in Name
    router.push("/basket#send-inquiry");
  };

  return (
    <button
      type="button"
      onClick={inquireNow}
      // Disabled for a moment while the page loads (saved basket not read yet)
      disabled={!isLoaded}
      className="inline-flex w-full sm:w-auto cursor-pointer items-center justify-center rounded bg-gray-900 px-6 py-3 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9] disabled:cursor-wait disabled:opacity-60 transition-colors"
    >
      Inquire now
    </button>
  );
};

export default InquireNowButton;
