// Display helpers. Prices are STORED as whole paise (₹180.00 = 18000)
// and only turned into "₹180" text here, right before showing them.

// "en-IN" gives Indian formatting, e.g. ₹1,20,000.
// Decimals only show when there are paise: 18000 → "₹180", 18050 → "₹180.50".
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

// Date and time in Indian time, e.g. "17 Dec 2026, 3:45 pm" (admin panel).
// The time zone is fixed, so the server and the browser always agree.
const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export function formatDateTime(isoDate: string): string {
  return dateTime.format(new Date(isoDate));
}

export function formatPaise(paise: number): string {
  return rupees.format(paise / 100);
}

// Price text for one piece:
//   contact_for_price        → "Contact for price"
//   min 18000, max 25000     → "₹180 – ₹250 / piece"
//   min 18000, max 18000     → "₹180 / piece"
export function formatPriceRange(
  minPaise: number | null,
  maxPaise: number | null,
  contactForPrice: boolean,
): string {
  // The database already guarantees: no contact_for_price → both prices exist.
  // The null check is just extra safety.
  if (contactForPrice || minPaise === null || maxPaise === null) {
    return "Contact for price";
  }

  if (minPaise === maxPaise) {
    return `${formatPaise(minPaise)} / piece`;
  }

  return `${formatPaise(minPaise)} – ${formatPaise(maxPaise)} / piece`;
}
