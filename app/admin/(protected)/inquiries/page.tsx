// /admin/inquiries: all buyer inquiries, newest first, with status tabs,
// search, country filter and pages of 25.
import Link from "next/link";
import InquiryFilters from "@/components/admin/InquiryFilters";
import InquiryList from "@/components/admin/InquiryList";
import {
  getInquiryCountries,
  getInquiryList,
  inquiryListHref,
  parseInquiryFilters,
} from "@/lib/admin-inquiries";
import { requireAdmin } from "@/lib/auth/admin";
import { STATUS_LABELS } from "@/lib/inquiry-status";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_LINK =
  "rounded border border-gray-300 dark:border-white/20 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/10";

export default async function AdminInquiriesPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseInquiryFilters(params);

  // ?deleted=<number> after deleting an inquiry (only digits are shown)
  const deletedId =
    typeof params.deleted === "string" && /^\d{1,12}$/.test(params.deleted) ? params.deleted : null;

  const [{ inquiries, counts, page, pageCount }, countries] = await Promise.all([
    getInquiryList(filters),
    getInquiryCountries(),
  ]);

  const searching = filters.q !== "" || filters.country !== "" || filters.from !== "" || filters.to !== "";
  const emptyText = searching
    ? "No inquiries match this search."
    : filters.status
      ? `No inquiries with status "${STATUS_LABELS[filters.status]}".`
      : "No inquiries yet. They appear here as soon as a buyer sends one.";

  return (
    <>
      <Link href="/admin" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
        ← Admin
      </Link>
      <h1 className="mt-1 text-3xl">Inquiries</h1>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {counts.all} {counts.all === 1 ? "inquiry" : "inquiries"}
        {searching && " match this search"} · {counts.new} new
      </p>

      {deletedId && (
        <p role="status" className="mt-6 rounded bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          Inquiry #{deletedId} was deleted.
        </p>
      )}

      <div className="mt-6">
        <InquiryFilters filters={filters} counts={counts} countries={countries} />
      </div>

      <div className="mt-6">
        <InquiryList inquiries={inquiries} emptyText={emptyText} />
      </div>

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link href={inquiryListHref({ ...filters, page: page - 1 })} className={PAGE_LINK}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link href={inquiryListHref({ ...filters, page: page + 1 })} className={PAGE_LINK}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
