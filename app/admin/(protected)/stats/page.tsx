// /admin/stats: inquiry numbers for a date range: totals per status,
// inquiries over time, most inquired products and buyer countries.
// All counting happens in the database (009_admin_inquiry_stats.sql).
import Link from "next/link";
import InquiriesChart from "@/components/admin/InquiriesChart";
import StatsBarList from "@/components/admin/StatsBarList";
import StatsRangePicker from "@/components/admin/StatsRangePicker";
import StatsTiles from "@/components/admin/StatsTiles";
import { inquiryListHref } from "@/lib/admin-inquiries";
import { getInquiryStats, winRate } from "@/lib/admin-stats";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateRange } from "@/lib/india-dates";
import { parseStatsRange } from "@/lib/stats-range";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CARD = "rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5 sm:p-6";
const COUNTRIES_SHOWN = 10;

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : many}`;

export default async function AdminStatsPage({ searchParams }: Props) {
  await requireAdmin();
  const { range, error } = parseStatsRange(await searchParams);
  const stats = await getInquiryStats(range);

  // Links to the inquiry list use the same dates. "All time" has no dates,
  // so its links match the list's tabs exactly.
  const listFrom = range.preset === "all" ? "" : stats.from;
  const listTo = range.preset === "all" ? "" : stats.to;

  // Countries: the top 10, the rest added up as "Other countries"
  const topCountries = stats.countries.slice(0, COUNTRIES_SHOWN);
  const otherCountries = stats.countries.slice(COUNTRIES_SHOWN);
  const otherCount = otherCountries.reduce((sum, c) => sum + c.count, 0);

  return (
    <>
      <Link href="/admin" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
        ← Admin
      </Link>
      <h1 className="mt-1 text-3xl">Stats</h1>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {formatDateRange(stats.from, stats.to)} · days in Indian time
      </p>

      <div className="mt-6">
        <StatsRangePicker
          range={range}
          shownFrom={stats.from}
          shownTo={stats.to}
          shownGroup={stats.group}
          error={error}
        />
      </div>

      <div className="mt-6">
        <StatsTiles
          total={stats.total}
          byStatus={stats.byStatus}
          winRate={winRate(stats.byStatus)}
          from={listFrom}
          to={listTo}
        />
      </div>

      <section className={`mt-6 ${CARD}`}>
        <h2 className="text-lg font-bold">Inquiries per {stats.group}</h2>
        {stats.group === "week" && range.group === "day" && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Shown per week: the range is too long for one bar per day.
          </p>
        )}
        <div className="mt-4">
          <InquiriesChart series={stats.series} group={stats.group} />
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className={CARD}>
          <h2 className="text-lg font-bold">Most inquired products</h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            In how many inquiries each product appeared · total pieces asked for
          </p>
          <div className="mt-4">
            <StatsBarList
              emptyText="No products asked for in this range."
              items={stats.topProducts.map((product) => ({
                key: product.productId ? `id-${product.productId}` : `deleted-${product.name}`,
                label: product.productId ? product.name : `${product.name} (deleted)`,
                detail: [product.code, plural(product.pieces, "piece", "pieces")].filter(Boolean).join(" · "),
                value: product.inquiries,
                valueText: plural(product.inquiries, "inquiry", "inquiries"),
                href: product.productId ? `/admin/products/${product.productId}` : undefined,
              }))}
            />
          </div>
        </section>

        <section className={CARD}>
          <h2 className="text-lg font-bold">Buyer countries</h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {plural(stats.countries.length, "country", "countries")} · click one to see its inquiries
          </p>
          <div className="mt-4">
            <StatsBarList
              emptyText="No inquiries in this range."
              items={[
                ...topCountries.map((c) => ({
                  key: c.country,
                  label: c.country,
                  value: c.count,
                  valueText: plural(c.count, "inquiry", "inquiries"),
                  href: inquiryListHref({ status: "", q: "", country: c.country, from: listFrom, to: listTo, page: 1 }),
                })),
                ...(otherCount > 0
                  ? [
                      {
                        key: "__other",
                        label: `Other countries (${otherCountries.length})`,
                        value: otherCount,
                        valueText: plural(otherCount, "inquiry", "inquiries"),
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </section>
      </div>
    </>
  );
}
