// Turns the raw URL values (?q=...&category=...&material=...&sort=...)
// into safe, checked filters. Anyone can type anything into a URL,
// so nothing from it is trusted as-is.
// Used on the server (page) and in the browser (filter bar), so no server-only code here.
import type { CatalogueFilters, SortOption } from "@/types/product";

// The shape Next.js gives a page for its URL values
export type RawSearchParams = { [key: string]: string | string[] | undefined };

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest first" },
];

const MAX_TEXT_LENGTH = 100;

export const EMPTY_FILTERS: CatalogueFilters = {
  q: "",
  category: "",
  material: "",
  sort: "default",
};

// ?a=1&a=2 arrives as an array; we only use the first value.
function firstValue(value: string | string[] | undefined): string {
  const text = Array.isArray(value) ? value[0] : value;
  return (text ?? "").trim().slice(0, MAX_TEXT_LENGTH);
}

function isSortOption(value: string): value is SortOption {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function parseCatalogueFilters(raw: RawSearchParams): CatalogueFilters {
  const category = firstValue(raw.category);
  const sort = firstValue(raw.sort);

  return {
    q: firstValue(raw.q),
    // Same rule as the database: lowercase letters, numbers, single dashes
    category: /^[a-z0-9]+(-[a-z0-9]+)*$/.test(category) ? category : "",
    material: firstValue(raw.material),
    // Unknown sort value → default
    sort: isSortOption(sort) ? sort : "default",
  };
}

// Makes the search text safe to put inside a Supabase search.
// These characters have special meaning in the query language, so we
// replace them with spaces: , ( ) " \ : * and the wildcards % _
export function cleanSearchText(q: string): string {
  return q
    .replace(/[,()"\\:*%_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Filters → URL, leaving out anything that's "show all", e.g.
// { category: "necklace", sort: "price-asc" } → "/products?category=necklace&sort=price-asc"
export function catalogueHref(filters: CatalogueFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.material) params.set("material", filters.material);
  if (filters.sort !== "default") params.set("sort", filters.sort);

  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export function hasActiveFilters(filters: CatalogueFilters): boolean {
  return Boolean(filters.q || filters.category || filters.material);
}
