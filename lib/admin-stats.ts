// Reading the stats dashboard numbers. SERVER ONLY.
// All counting happens in the database (inquiry_stats() in
// supabase/sql/009_admin_inquiry_stats.sql); this file only asks for it
// and turns the answer into the shape the page uses.
// Pages using this must call requireAdmin() first.
import "server-only";
import { INQUIRY_STATUSES } from "@/lib/inquiry-status";
import { createClient } from "@/lib/supabase/server";
import type { InquiryStatus } from "@/types/inquiry";
import type { InquiryStats, StatsRange } from "@/types/stats";

// The answer exactly as the database sends it (JSON, snake_case names)
type RawStats = {
  from: string;
  to: string;
  group: "day" | "week";
  total: number;
  by_status: Partial<Record<InquiryStatus, number>>;
  series: { period: string; count: number }[];
  countries: { country: string; count: number }[];
  top_products: {
    product_id: number | null;
    name: string;
    code: string | null;
    inquiries: number;
    pieces: number;
  }[];
};

export async function getInquiryStats(range: StatsRange): Promise<InquiryStats> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("inquiry_stats", {
    p_from: range.from,
    p_to: range.to,
    p_group: range.group,
  });

  if (error) throw new Error(`Could not load stats: ${error.message}`);
  const raw = data as RawStats;

  // Every status gets a number, also the ones with 0 inquiries
  const byStatus = {} as Record<InquiryStatus, number>;
  for (const status of INQUIRY_STATUSES) byStatus[status] = Number(raw.by_status?.[status] ?? 0);

  return {
    from: raw.from,
    to: raw.to,
    group: raw.group,
    total: Number(raw.total),
    byStatus,
    series: raw.series.map((row) => ({ period: row.period, count: Number(row.count) })),
    countries: raw.countries.map((row) => ({ country: row.country, count: Number(row.count) })),
    topProducts: raw.top_products.map((row) => ({
      productId: row.product_id,
      name: row.name,
      code: row.code,
      inquiries: Number(row.inquiries),
      pieces: Number(row.pieces),
    })),
  };
}

// Won ÷ (Won + Lost), as a whole percentage; null while nothing is decided yet
export function winRate(byStatus: Record<InquiryStatus, number>): number | null {
  const decided = byStatus.won + byStatus.lost;
  return decided === 0 ? null : Math.round((byStatus.won / decided) * 100);
}
