// The status tabs, search box and country filter above the inquiry list.
// No browser code needed: the tabs are links, and the search is a normal
// form that puts the filters in the web address (?q=…&country=…) when
// "Search" is pressed. The server page then loads the matching inquiries.
import Link from "next/link";
import { inquiryListHref, type StatusCounts } from "@/lib/admin-inquiries";
import { formatDateRange, formatDateText } from "@/lib/india-dates";
import { INQUIRY_STATUSES, STATUS_LABELS } from "@/lib/inquiry-status";
import type { InquiryListFilters } from "@/types/inquiry";

type Props = {
  filters: InquiryListFilters;
  counts: StatusCounts;
  countries: string[];
};

const INPUT =
  "w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 text-sm outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0]";

// "17 Nov – 17 Dec 2026", "from 17 Nov 2026" or "until 17 Dec 2026"
function dateText(from: string, to: string): string {
  if (from && to) return formatDateRange(from, to);
  return from ? `from ${formatDateText(from)}` : `until ${formatDateText(to)}`;
}

const InquiryFilters = ({ filters, counts, countries }: Props) => {
  const tabs = [
    { value: "" as const, label: "All", count: counts.all },
    ...INQUIRY_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status], count: counts[status] })),
  ];
  const hasSearch = filters.q !== "" || filters.country !== "";

  return (
    <div className="space-y-4">
      {/* Tabs: scroll sideways on small phones */}
      <nav aria-label="Inquiry status" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {tabs.map((tab) => {
            const active = filters.status === tab.value;
            return (
              <li key={tab.value || "all"}>
                <Link
                  // A new tab starts at page 1, keeping the search
                  href={inquiryListHref({ ...filters, status: tab.value, page: 1 })}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
                    active
                      ? "border-gray-900 bg-gray-900 text-white dark:border-[#E8E2D0] dark:bg-[#E8E2D0] dark:text-gray-900"
                      : "border-gray-300 hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10"
                  }`}
                >
                  {tab.label} <span className={active ? "" : "text-gray-500 dark:text-gray-400"}>({tab.count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* method="get": the fields go into the web address */}
      <form method="get" action="/admin/inquiries" className="grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
        {/* Keep the chosen tab when searching */}
        {filters.status && <input type="hidden" name="status" value={filters.status} />}
        {/* Keep the dates (from a stats page link) too */}
        {filters.from && <input type="hidden" name="from" value={filters.from} />}
        {filters.to && <input type="hidden" name="to" value={filters.to} />}

        <label>
          <span className="sr-only">Search inquiries</span>
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            maxLength={100}
            placeholder="Name, email, company, phone or inquiry number"
            className={INPUT}
          />
        </label>

        <label>
          <span className="sr-only">Country</span>
          <select name="country" defaultValue={filters.country} className={INPUT}>
            <option value="">All countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-sm text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
          >
            Search
          </button>
          {hasSearch && (
            <Link
              href={inquiryListHref({ ...filters, q: "", country: "", page: 1 })}
              className="text-sm underline hover:text-gray-600 dark:hover:text-gray-300"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      {/* Dates only come from the stats page links: show them, with a way out */}
      {(filters.from || filters.to) && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Dates: {dateText(filters.from, filters.to)} ·{" "}
          <Link
            href={inquiryListHref({ ...filters, from: "", to: "", page: 1 })}
            className="underline hover:text-gray-900 dark:hover:text-gray-200"
          >
            Clear dates
          </Link>
        </p>
      )}
    </div>
  );
};

export default InquiryFilters;
