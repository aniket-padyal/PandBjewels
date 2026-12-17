// The date range above the stats: quick buttons (Last 7 days … All time),
// a From / To form and a Day / Week switch. No browser code needed: the
// buttons are links and the form puts the dates in the web address.
import Link from "next/link";
import { presetRange, STATS_PRESETS, statsHref } from "@/lib/stats-range";
import type { StatsGroup, StatsRange } from "@/types/stats";

type Props = {
  range: StatsRange;
  shownFrom: string; // the real dates used (for the From / To boxes)
  shownTo: string;
  shownGroup: StatsGroup; // can be "week" even if "day" was asked (long ranges)
  error: string | null;
};

const PILL = "block whitespace-nowrap rounded-full border px-3 py-1.5 text-sm";
const PILL_ACTIVE = "border-gray-900 bg-gray-900 text-white dark:border-[#E8E2D0] dark:bg-[#E8E2D0] dark:text-gray-900";
const PILL_IDLE = "border-gray-300 hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10";
const INPUT =
  "rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 text-sm outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0]";

const StatsRangePicker = ({ range, shownFrom, shownTo, shownGroup, error }: Props) => (
  <div className="space-y-4">
    {/* Quick ranges: scroll sideways on small phones */}
    <nav aria-label="Date range" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-2">
        {STATS_PRESETS.map((preset) => {
          const active = range.preset === preset.value;
          return (
            <li key={preset.value}>
              <Link
                href={statsHref(presetRange(preset.value))}
                aria-current={active ? "page" : undefined}
                className={`${PILL} ${active ? PILL_ACTIVE : PILL_IDLE}`}
              >
                {preset.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>

    <div className="flex flex-wrap items-end justify-between gap-4">
      {/* Any other range. method="get": the dates go into the web address. */}
      <form method="get" action="/admin/stats" className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="block text-gray-600 dark:text-gray-400">From</span>
          <input type="date" name="from" defaultValue={shownFrom} max={shownTo} required className={INPUT} />
        </label>
        <label className="text-sm">
          <span className="block text-gray-600 dark:text-gray-400">To</span>
          <input type="date" name="to" defaultValue={shownTo} required className={INPUT} />
        </label>
        <button
          type="submit"
          className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-sm text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
        >
          Show
        </button>
      </form>

      {/* One bar per day or per week */}
      <div role="group" aria-label="Bars per" className="flex gap-2">
        {(["day", "week"] as const).map((group) => (
          <Link
            key={group}
            href={statsHref({ ...range, group })}
            aria-current={shownGroup === group ? "true" : undefined}
            className={`${PILL} ${shownGroup === group ? PILL_ACTIVE : PILL_IDLE}`}
          >
            Per {group}
          </Link>
        ))}
      </div>
    </div>

    {error && (
      <p role="alert" className="rounded bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
        {error}
      </p>
    )}
  </div>
);

export default StatsRangePicker;
