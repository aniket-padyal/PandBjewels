// React hook to read the inquiry basket in a component:
//   const { items, isLoaded } = useBasket();
//
// Every component using it sees the same basket and re-draws as soon as it
// changes (e.g. the navbar count goes up when you tap "Add to inquiry basket").
//
// useSyncExternalStore is React's built-in way to read data that lives outside
// React (here: localStorage). On the server it uses getServerBasket (= null),
// and in the browser getBasket, without hydration warnings.
import { useSyncExternalStore } from "react";
import { getBasket, getServerBasket, subscribeToBasket } from "@/lib/basket";
import type { BasketItem } from "@/types/basket";

const NO_ITEMS: BasketItem[] = [];

export function useBasket() {
  const items = useSyncExternalStore(subscribeToBasket, getBasket, getServerBasket);

  return {
    items: items ?? NO_ITEMS,
    // false for a moment while the page first loads (localStorage not read yet)
    isLoaded: items !== null,
  };
}
