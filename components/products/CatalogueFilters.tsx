"use client"; // Runs in the browser: it reacts to typing and dropdown changes

// The catalogue filter bar: search box + category, material and sort dropdowns.
// It doesn't filter anything itself: it changes the URL
// (e.g. /products?category=necklace), and the server page loads the matching products.
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { catalogueHref, EMPTY_FILTERS, hasActiveFilters, SORT_OPTIONS } from "@/lib/catalogue-filters";
import type { CatalogueFilters as Filters, FilterOptions, SortOption } from "@/types/product";

type Props = {
  filters: Filters; // the filters currently in the URL (from the server page)
  options: FilterOptions;
};

const SEARCH_DELAY_MS = 300; // wait this long after the last keypress before searching

const selectClasses =
  "w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 text-sm focus:border-gray-900 dark:focus:border-[#E8E2D0] focus:outline-none";

const CatalogueFilters = ({ filters, options }: Props) => {
  const router = useRouter();
  // isPending is true while the new results are loading
  const [isPending, startTransition] = useTransition();

  // What's typed in the search box right now (may be ahead of the URL)
  const [text, setText] = useState(filters.q);
  // The last search text WE sent to the URL
  const [sentQ, setSentQ] = useState(filters.q);

  // The URL's search changed and it wasn't us (Back/Forward button):
  // show that search in the box. (React's recommended way to update
  // state when a prop changes: during render, not in an effect.)
  if (filters.q !== sentQ) {
    setSentQ(filters.q);
    setText(filters.q);
  }

  // Go to the URL for these filters.
  // push = new history entry (Back works), replace = overwrite (used while typing,
  // so Back doesn't step through every letter).
  function go(next: Filters, mode: "push" | "replace" = "push") {
    setSentQ(next.q);
    startTransition(() => {
      router[mode](catalogueHref(next), { scroll: false });
    });
  }

  // Search: wait until the visitor stops typing, then update the URL.
  useEffect(() => {
    const q = text.trim();
    if (q === filters.q) return;

    const timer = setTimeout(() => go({ ...filters, q }, "replace"), SEARCH_DELAY_MS);
    // A new keypress cancels the previous timer
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- go() is recreated each render; text and filters are what matter
  }, [text, filters]);

  // Dropdowns: apply right away (and keep whatever is typed in the search box)
  function change(field: "category" | "material" | "sort", value: string) {
    go({ ...filters, q: text.trim(), [field]: value });
  }

  function clearAll() {
    setText("");
    go({ ...EMPTY_FILTERS, sort: filters.sort });
  }

  return (
    <div className="px-4 sm:px-8 pt-6">
      {/* Phones: search on top, dropdowns 2 per row. Larger screens: one row. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="col-span-2 md:col-span-1">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search name, design code or material"
            maxLength={100}
            className={selectClasses}
          />
        </label>

        <label>
          <span className="sr-only">Category</span>
          <select
            value={filters.category}
            onChange={(e) => change("category", e.target.value)}
            className={selectClasses}
          >
            <option value="">All categories</option>
            {options.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Material</span>
          <select
            value={filters.material}
            onChange={(e) => change("material", e.target.value)}
            className={selectClasses}
          >
            <option value="">All materials</option>
            {options.materials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="col-span-2 md:col-span-1">
          <span className="sr-only">Sort by</span>
          <select
            value={filters.sort}
            onChange={(e) => change("sort", e.target.value as SortOption)}
            className={selectClasses}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                Sort: {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-2 flex h-6 items-center gap-4 text-sm">
        {hasActiveFilters(filters) && (
          <button type="button" onClick={clearAll} className="underline hover:text-gray-600 dark:hover:text-gray-300">
            Clear filters
          </button>
        )}
        {/* aria-live: screen readers announce when this text changes */}
        <span aria-live="polite" className="text-gray-500 dark:text-gray-400">
          {isPending ? "Updating…" : ""}
        </span>
      </div>
    </div>
  );
};

export default CatalogueFilters;
