// Types for the admin stats dashboard (Step 15).
import type { InquiryStatus } from "@/types/inquiry";

// The quick range buttons; "custom" = the From / To dates were chosen
export type StatsPreset = "7d" | "30d" | "90d" | "year" | "all" | "custom";

// One bar per day or per week
export type StatsGroup = "day" | "week";

// The range in the web address, checked (see lib/stats-range.ts)
export type StatsRange = {
  preset: StatsPreset;
  from: string | null; // "YYYY-MM-DD"; null = since the first inquiry
  to: string | null; // null = today
  group: StatsGroup;
};

// What the page shows: the answer of inquiry_stats() in the database
export type InquiryStats = {
  from: string; // the real first and last day used ("YYYY-MM-DD")
  to: string;
  group: StatsGroup; // can become "week" for long ranges
  total: number;
  byStatus: Record<InquiryStatus, number>;
  series: { period: string; count: number }[]; // period = first day of the day/week
  countries: { country: string; count: number }[]; // most first
  topProducts: {
    productId: number | null; // null = deleted since
    name: string;
    code: string | null;
    inquiries: number; // in how many inquiries
    pieces: number; // total pieces asked for
  }[];
};
