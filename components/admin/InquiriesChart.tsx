"use client"; // Recharts draws the chart in the browser (hover tooltips, resizing)

// "Inquiries over time": one bar per day or per week. Days with no
// inquiries are bars of 0, so quiet periods are visible.
// Colours come from CSS classes on the wrapper (see CHART_COLOURS), so the
// chart follows light / dark mode like the rest of the site.
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { addDays, formatDateRange, formatDateText } from "@/lib/india-dates";
import type { StatsGroup } from "@/types/stats";

type Props = {
  series: { period: string; count: number }[];
  group: StatsGroup;
};

type ChartRow = { period: string; count: number; label: string; fullLabel: string };

// Recharts draws SVG; these Tailwind classes colour its parts:
// bars blue, grid lines and axis text quiet grey, hover band light grey.
const CHART_COLOURS = [
  "[&_.recharts-bar-rectangle_path]:fill-[#257de0] dark:[&_.recharts-bar-rectangle_path]:fill-[#338ced]",
  "[&_.recharts-cartesian-grid_line]:stroke-gray-200 dark:[&_.recharts-cartesian-grid_line]:stroke-white/10",
  "[&_.recharts-cartesian-axis-tick-value]:fill-gray-500 dark:[&_.recharts-cartesian-axis-tick-value]:fill-gray-400",
  "[&_.recharts-tooltip-cursor]:fill-gray-100 dark:[&_.recharts-tooltip-cursor]:fill-white/5",
].join(" ");

// The box that appears when hovering (or tapping) a bar
function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: ChartRow }[] }) {
  const row = active ? payload?.[0]?.payload : undefined;
  if (!row) return null;
  return (
    <div className="rounded border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] px-3 py-2 text-sm shadow">
      <p className="text-gray-600 dark:text-gray-400">{row.fullLabel}</p>
      <p className="font-semibold">
        {row.count} {row.count === 1 ? "inquiry" : "inquiries"}
      </p>
    </div>
  );
}

const InquiriesChart = ({ series, group }: Props) => {
  const rows: ChartRow[] = series.map(({ period, count }) => ({
    period,
    count,
    label: formatDateText(period, false), // "17 Dec" under the bar
    fullLabel: group === "week" ? `Week of ${formatDateRange(period, addDays(period, 6))}` : formatDateText(period),
  }));

  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return (
    <div>
      {/* role="img" + label: screen readers hear a summary instead of the drawing */}
      <div
        role="img"
        aria-label={`Bar chart: ${total} inquiries, one bar per ${group}. The table below has every number.`}
        className={`h-64 w-full sm:h-72 ${CHART_COLOURS}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} minTickGap={16} />
            {/* allowDecimals false: inquiries are whole numbers */}
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={48} />
            <Tooltip content={<ChartTooltip />} />
            {/* Thin bars with rounded tops, square at the bottom */}
            <Bar dataKey="count" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* The same numbers as a table: for exact reading and screen readers */}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-gray-600 dark:text-gray-400 hover:underline">Show as table</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left">
            <thead className="text-gray-500 dark:text-gray-400">
              <tr>
                <th className="py-1 font-normal">{group === "week" ? "Week" : "Day"}</th>
                <th className="py-1 text-right font-normal">Inquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {rows.map((row) => (
                <tr key={row.period}>
                  <td className="py-1">{row.fullLabel}</td>
                  <td className="py-1 text-right">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};

export default InquiriesChart;
