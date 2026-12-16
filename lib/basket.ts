// The inquiry basket: saved in the browser's localStorage, so it survives a
// page refresh and closing the browser. No database is involved in this step.
//
// All basket logic lives here. Components don't touch localStorage directly:
// they read the basket with the useBasket() hook (lib/use-basket.ts) and change
// it with addToBasket / setQuantity / removeFromBasket / clearBasket below.
import type { BasketItem } from "@/types/basket";
import type { ProductDetail } from "@/types/product";

const STORAGE_KEY = "inquiry-basket";

// Upper limit for one product, to stop silly values like 99999999999
export const MAX_QUANTITY = 100_000;

// ---------- Quantity rules ----------

// Allowed quantities are: MOQ, MOQ + 1 lot, MOQ + 2 lots, ...
// e.g. MOQ 50, lot size 10 → 50, 60, 70...
// - below the MOQ (or not a number) → the MOQ
// - between two steps (e.g. 55) → rounded UP to the next step (60)
// - above MAX_QUANTITY → the biggest allowed step below it
export function normaliseQuantity(quantity: number, moq: number, lotSize: number): number {
  if (!Number.isFinite(quantity) || quantity <= moq) return moq;

  const lotsAboveMoq = Math.ceil((quantity - moq) / lotSize);
  const maxLots = Math.max(0, Math.floor((MAX_QUANTITY - moq) / lotSize));

  return moq + Math.min(lotsAboveMoq, maxLots) * lotSize;
}

// The biggest quantity allowed for this product (used to disable the + button)
export function maxQuantity(moq: number, lotSize: number): number {
  return normaliseQuantity(MAX_QUANTITY, moq, lotSize);
}

// ---------- Reading saved data safely ----------

const isPositiveWholeNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0;

const isPriceOrNull = (value: unknown): value is number | null =>
  value === null || (typeof value === "number" && Number.isInteger(value) && value >= 0);

// Only our own photos (paths like "/product-img/x.jpeg") are allowed.
// next/image refuses other websites' images, and this also blocks junk values.
const isLocalImagePath = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//");

// Saved data could be old, broken, or edited by hand in the browser.
// This checks one saved item and returns a clean copy, or null if it's unusable.
function cleanItem(value: unknown): BasketItem | null {
  if (typeof value !== "object" || value === null) return null;
  const item = value as Record<string, unknown>;

  if (
    !isPositiveWholeNumber(item.productId) ||
    typeof item.slug !== "string" ||
    typeof item.name !== "string" ||
    !isPositiveWholeNumber(item.moq) ||
    !isPositiveWholeNumber(item.lotSize) ||
    !isPriceOrNull(item.priceMinPaise) ||
    !isPriceOrNull(item.priceMaxPaise) ||
    typeof item.contactForPrice !== "boolean"
  ) {
    return null;
  }

  return {
    productId: item.productId,
    slug: item.slug,
    name: item.name,
    imageUrl: isLocalImagePath(item.imageUrl) ? item.imageUrl : null,
    moq: item.moq,
    lotSize: item.lotSize,
    priceMinPaise: item.priceMinPaise,
    priceMaxPaise: item.priceMaxPaise,
    contactForPrice: item.contactForPrice,
    quantity: normaliseQuantity(Number(item.quantity), item.moq, item.lotSize),
  };
}

function readSavedBasket(): BasketItem[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const data: unknown = JSON.parse(saved);
    if (!Array.isArray(data)) return [];

    // Clean every item and drop broken ones and duplicates of the same product
    const items: BasketItem[] = [];
    for (const value of data) {
      const item = cleanItem(value);
      if (item && !items.some((existing) => existing.productId === item.productId)) {
        items.push(item);
      }
    }
    return items;
  } catch {
    // Broken JSON, or storage is blocked (e.g. some private browsing modes)
    return [];
  }
}

// ---------- The shared basket (used by the useBasket hook) ----------

// `current` is the basket as last read or saved. React compares it by reference
// to know if something changed, so we only make a new array when it does.
// null = not read from localStorage yet.
let current: BasketItem[] | null = null;

// Components that want to know when the basket changes (via useBasket)
const listeners = new Set<() => void>();

const notifyListeners = () => listeners.forEach((listener) => listener());

export function subscribeToBasket(listener: () => void): () => void {
  listeners.add(listener);

  // The "storage" event fires when ANOTHER tab changes localStorage:
  // re-read it, so two open tabs show the same basket.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      current = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// The basket in the browser
export function getBasket(): BasketItem[] {
  if (current === null) current = readSavedBasket();
  return current;
}

// On the server there is no localStorage. null = "not known yet",
// so the page can show a loading placeholder instead of "basket is empty".
export function getServerBasket(): null {
  return null;
}

function saveBasket(items: BasketItem[]) {
  current = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or blocked: the basket still works until the page is closed
  }
  notifyListeners();
}

// ---------- Changing the basket ----------

// Adds a product with its MOQ as the starting quantity.
// If it's already in the basket, nothing changes.
export function addToBasket(product: ProductDetail) {
  const items = getBasket();
  if (items.some((item) => item.productId === product.id)) return;

  const newItem: BasketItem = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    imageUrl: product.images[0]?.image_url ?? null,
    moq: product.moq,
    lotSize: product.lot_size,
    priceMinPaise: product.price_min_paise,
    priceMaxPaise: product.price_max_paise,
    contactForPrice: product.contact_for_price,
    quantity: product.moq,
  };
  saveBasket([...items, newItem]);
}

// Sets a new quantity (corrected by the quantity rules above).
// Returns the quantity that was actually saved.
export function setQuantity(productId: number, quantity: number): number | null {
  const items = getBasket();
  const target = items.find((item) => item.productId === productId);
  if (!target) return null;

  const corrected = normaliseQuantity(quantity, target.moq, target.lotSize);
  saveBasket(
    items.map((item) => (item.productId === productId ? { ...item, quantity: corrected } : item)),
  );
  return corrected;
}

export function removeFromBasket(productId: number) {
  saveBasket(getBasket().filter((item) => item.productId !== productId));
}

export function clearBasket() {
  saveBasket([]);
}
