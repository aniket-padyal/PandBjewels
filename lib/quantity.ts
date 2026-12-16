// Quantity rules for wholesale orders. Used in TWO places:
// - the basket in the browser (lib/basket.ts), to correct what the buyer types
// - the server when an inquiry is sent (app/basket/actions.ts), to reject tampered quantities

// Upper limit for one product, to stop silly values like 99999999999
export const MAX_QUANTITY = 100_000;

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

// True only if the quantity is exactly one of the allowed steps
export function isValidQuantity(quantity: number, moq: number, lotSize: number): boolean {
  return Number.isInteger(quantity) && normaliseQuantity(quantity, moq, lotSize) === quantity;
}
