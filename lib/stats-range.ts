// The stats page's date range, read from and written to the web address:
//   /admin/stats                         → last 30 days, per day (the default)
//   /admin/stats?range=year              → this year, per week
//   /admin/stats?from=2026-11-01&to=2026-11-30&group=week
import { addDays, daysBetween, isDateText, todayInIndia } from "@/lib/india-dates";
import type { StatsGroup, StatsPreset, StatsRange } from "@/types/stats";

export const STATS_PRESETS: { value: Exclude<StatsPreset, "custom">; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "year", label: "This year" },
  { value: "all", label: "All time" },
];

const DEFAULT_PRESET = "30d";
const MAX_CUSTOM_DAYS = 5 * 366; // a chosen range can be at most about 5 years
const DAY_BARS_MAX = 120; // longer ranges show one bar per week by default

// Day or week, if the web address doesn't say: long ranges → week
function defaultGroup(preset: StatsPreset, from: string | null, to: string | null): StatsGroup {
  if (preset === "year" || preset === "all") return "week";
  if (from && to && daysBetween(from, to) > DAY_BARS_MAX) return "week";
  return "day";
}

// The first and last day of a quick-range button
function presetDates(preset: Exclude<StatsPreset, "custom">): { from: string | null; to: string | null } {
  const today = todayInIndia();
  switch (preset) {
    case "7d":
      return { from: addDays(today, -6), to: today }; // today + the 6 days before
    case "30d":
      return { from: addDays(today, -29), to: today };
    case "90d":
      return { from: addDays(today, -89), to: today };
    case "year":
      return { from: `${today.slice(0, 4)}-01-01`, to: today };
    case "all":
      return { from: null, to: null }; // the database works these out
  }
}

function isPreset(value: string): value is Exclude<StatsPreset, "custom"> {
  return STATS_PRESETS.some((p) => p.value === value);
}

// The page's searchParams → a checked range. A wrong custom range falls back
// to the default, with a message saying why.
export function parseStatsRange(params: Record<string, string | string[] | undefined>): {
  range: StatsRange;
  error: string | null;
} {
  const first = (key: string) => {
    const value = params[key];
    return ((Array.isArray(value) ? value[0] : value) ?? "").trim();
  };
  const groupParam = first("group");
  const pickGroup = (preset: StatsPreset, from: string | null, to: string | null): StatsGroup =>
    groupParam === "day" || groupParam === "week" ? groupParam : defaultGroup(preset, from, to);

  const fromParam = first("from");
  const toParam = first("to");

  // From / To chosen by hand
  if (fromParam || toParam) {
    const from = fromParam;
    const to = toParam || todayInIndia(); // no To → up to today
    let error: string | null = null;

    if (!isDateText(from) || !isDateText(to)) error = "Please choose both dates.";
    else if (from > to) error = "The From date must be on or before the To date.";
    else if (daysBetween(from, to) > MAX_CUSTOM_DAYS) error = "Please choose a range of at most 5 years.";

    if (!error) return { range: { preset: "custom", from, to, group: pickGroup("custom", from, to) }, error: null };

    const fallback = presetDates(DEFAULT_PRESET);
    return {
      range: { preset: DEFAULT_PRESET, ...fallback, group: defaultGroup(DEFAULT_PRESET, fallback.from, fallback.to) },
      error: `${error} Showing the last 30 days instead.`,
    };
  }

  const rangeParam = first("range");
  const preset = isPreset(rangeParam) ? rangeParam : DEFAULT_PRESET;
  const dates = presetDates(preset);
  return { range: { preset, ...dates, group: pickGroup(preset, dates.from, dates.to) }, error: null };
}

// A range → its web address. The default range and default day/week are
// left out, to keep the address short.
export function statsHref(range: StatsRange): string {
  const params = new URLSearchParams();
  if (range.preset === "custom") {
    if (range.from) params.set("from", range.from);
    if (range.to) params.set("to", range.to);
  } else if (range.preset !== DEFAULT_PRESET) {
    params.set("range", range.preset);
  }
  if (range.group !== defaultGroup(range.preset, range.from, range.to)) params.set("group", range.group);

  const query = params.toString();
  return query ? `/admin/stats?${query}` : "/admin/stats";
}

// The quick-range button's range (with its own default day/week)
export function presetRange(preset: Exclude<StatsPreset, "custom">): StatsRange {
  const dates = presetDates(preset);
  return { preset, ...dates, group: defaultGroup(preset, dates.from, dates.to) };
}
