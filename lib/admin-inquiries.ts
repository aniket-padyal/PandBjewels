// Reading inquiries for the ADMIN panel. SERVER ONLY.
// Uses the logged-in admin's own connection: the database rules from
// 008_admin_inquiry_rules.sql let ONLY admins read inquiries.
// Pages using this must call requireAdmin() first.
import "server-only";
import { addDays, isDateText, startOfDayInIndia } from "@/lib/india-dates";
import { isInquiryStatus } from "@/lib/inquiry-status";
import { createClient } from "@/lib/supabase/server";
import type {
  AdminInquiryDetails,
  AdminInquiryRow,
  InquiryListFilters,
  InquiryStatus,
} from "@/types/inquiry";

export const INQUIRIES_PER_PAGE = 25;
const SEARCH_MAX = 100;

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

// ---------- Filters in the web address ----------

// Only keeps characters a name, email, company, phone or number can have.
// Commas, brackets, quotes and * have a special meaning in Supabase filters,
// so they're removed: typed text can never change what the search does.
// (\p{L} = letters of any language, \p{M} = accent / vowel signs like in "प्रिया",
// \p{N} = digits)
export function cleanSearchText(text: string): string {
  return text
    .replace(/[^\p{L}\p{M}\p{N}\s@.+\-'_]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SEARCH_MAX);
}

// The page's searchParams → clean filters (anything strange is ignored)
export function parseInquiryFilters(params: Record<string, string | string[] | undefined>): InquiryListFilters {
  const first = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };

  const status = first("status");
  const page = Number(first("page"));
  const from = first("from").trim();
  const to = first("to").trim();

  return {
    status: isInquiryStatus(status) ? status : "",
    q: cleanSearchText(first("q")),
    country: first("country").trim().slice(0, 60),
    // Not a real date → ignored
    from: isDateText(from) ? from : "",
    to: isDateText(to) ? to : "",
    page: Number.isInteger(page) && page >= 1 && page <= 100000 ? page : 1,
  };
}

// Filters → web address, e.g. /admin/inquiries?status=new&q=priya&page=2
// (empty filters and page 1 are left out, to keep the address short)
export function inquiryListHref(filters: InquiryListFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.q) params.set("q", filters.q);
  if (filters.country) params.set("country", filters.country);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `/admin/inquiries?${query}` : "/admin/inquiries";
}

// ---------- Queries ----------

// The search as a Supabase "or" filter: name OR email OR company OR phone
// contains the text, OR (if it's a number) it's the inquiry number.
function searchFilter(q: string): string | null {
  if (!q) return null;
  // The value in double quotes, % = "anything before/after"
  const parts = ["name", "email", "company", "phone"].map((column) => `${column}.ilike."%${q}%"`);
  if (/^\d{1,12}$/.test(q)) parts.push(`id.eq.${q}`);
  return parts.join(",");
}

// A query on inquiries with the search, country and status filters applied.
// `head: true` = only count the rows, don't send them.
function filteredInquiries(
  supabase: SupabaseClient,
  columns: string,
  filters: InquiryListFilters,
  status: InquiryStatus | "",
  head: boolean,
) {
  let query = supabase.from("inquiries").select(columns, { count: "exact", head });
  if (status) query = query.eq("status", status);
  if (filters.country) query = query.eq("country", filters.country);
  // Dates count in Indian time, the same way as the stats page:
  // from 00:00 on `from` up to (not including) 00:00 on the day after `to`
  if (filters.from) query = query.gte("created_at", startOfDayInIndia(filters.from));
  if (filters.to) query = query.lt("created_at", startOfDayInIndia(addDays(filters.to, 1)));
  const search = searchFilter(filters.q);
  if (search) query = query.or(search);
  return query;
}

export type StatusCounts = Record<InquiryStatus | "all", number>;

// How many inquiries each tab has (with the current search and country)
async function getStatusCounts(supabase: SupabaseClient, filters: InquiryListFilters): Promise<StatusCounts> {
  const tabs: (InquiryStatus | "all")[] = ["all", "new", "contacted", "sample_sent", "won", "lost"];

  const results = await Promise.all(
    tabs.map((tab) => filteredInquiries(supabase, "id", filters, tab === "all" ? "" : tab, true)),
  );

  const counts = {} as StatusCounts;
  results.forEach(({ count, error }, i) => {
    if (error) throw new Error(`Could not count inquiries: ${error.message}`);
    counts[tabs[i]] = count ?? 0;
  });
  return counts;
}

type ListRow = Omit<AdminInquiryRow, "itemCount"> & { items: { count: number }[] };

// One page of the list, newest first, plus the tab counts.
// The page number is corrected if it's past the last page.
export async function getInquiryList(filters: InquiryListFilters): Promise<{
  inquiries: AdminInquiryRow[];
  counts: StatusCounts;
  page: number;
  pageCount: number;
}> {
  const supabase = await createClient();

  const counts = await getStatusCounts(supabase, filters);
  const total = filters.status ? counts[filters.status] : counts.all;
  const pageCount = Math.max(1, Math.ceil(total / INQUIRIES_PER_PAGE));
  const page = Math.min(filters.page, pageCount);
  const from = (page - 1) * INQUIRIES_PER_PAGE;

  if (total === 0) return { inquiries: [], counts, page, pageCount };

  // items:inquiry_items(count) = how many products each inquiry has
  const { data, error } = await filteredInquiries(
    supabase,
    "id, name, company, country, status, created_at, items:inquiry_items(count)",
    filters,
    filters.status,
    false,
  )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + INQUIRIES_PER_PAGE - 1);

  if (error) throw new Error(`Could not load inquiries: ${error.message}`);

  // Supabase doesn't know our table links (no generated types), so we tell
  // TypeScript the real shape with "as unknown as".
  const inquiries = ((data ?? []) as unknown as ListRow[]).map(({ items, ...row }) => ({
    ...row,
    itemCount: items[0]?.count ?? 0,
  }));

  return { inquiries, counts, page, pageCount };
}

// Every country that has sent an inquiry, A–Z (for the country filter).
// Fine while there are hundreds of inquiries; Step 15 can count by country in the database.
export async function getInquiryCountries(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("inquiries").select("country");

  if (error) throw new Error(`Could not load countries: ${error.message}`);
  const countries = (data as { country: string }[]).map((row) => row.country);
  return [...new Set(countries)].sort((a, b) => a.localeCompare(b));
}

// One inquiry with its products, or null if there's none
export async function getInquiryForAdmin(id: number): Promise<AdminInquiryDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inquiries")
    .select(
      `id, name, company, country, phone, email, message, status, owner_notes, created_at, updated_at,
       items:inquiry_items(id, product_id, product_name, product_code, quantity,
                           price_min_paise, price_max_paise, contact_for_price)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Could not load inquiry: ${error.message}`);
  if (!data) return null;

  const inquiry = data as unknown as AdminInquiryDetails;
  // Products in the order the buyer added them
  return { ...inquiry, items: [...inquiry.items].sort((a, b) => a.id - b.id) };
}
