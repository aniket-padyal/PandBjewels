// The number tiles: total, one per status, and the win rate.
// Each count is a link to the inquiry list showing exactly those inquiries,
// so the numbers can be checked against the list.
import Link from "next/link";
import { inquiryListHref } from "@/lib/admin-inquiries";
import { INQUIRY_STATUSES, STATUS_DOT_CLASSES, STATUS_LABELS } from "@/lib/inquiry-status";
import type { InquiryStatus } from "@/types/inquiry";

type Props = {
  total: number;
  byStatus: Record<InquiryStatus, number>;
  winRate: number | null;
  // The dates for the list links ("" = no date filter, for All time)
  from: string;
  to: string;
};

const TILE =
  "block h-full rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-4";
const TILE_LINK = `${TILE} hover:border-gray-900 dark:hover:border-[#E8E2D0]`;

const StatsTiles = ({ total, byStatus, winRate, from, to }: Props) => {
  const listHref = (status: InquiryStatus | "") =>
    inquiryListHref({ status, q: "", country: "", from, to, page: 1 });

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      <li className="col-span-2 sm:col-span-1">
        <Link href={listHref("")} className={TILE_LINK}>
          <p className="text-sm text-gray-600 dark:text-gray-400">All inquiries</p>
          <p className="mt-1 text-3xl font-semibold">{total.toLocaleString("en-IN")}</p>
        </Link>
      </li>

      {INQUIRY_STATUSES.map((status) => (
        <li key={status}>
          <Link href={listHref(status)} className={TILE_LINK}>
            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              {/* The coloured dot matches the status label in the list */}
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT_CLASSES[status]}`} />
              {STATUS_LABELS[status]}
            </p>
            <p className="mt-1 text-3xl font-semibold">{byStatus[status].toLocaleString("en-IN")}</p>
          </Link>
        </li>
      ))}

      <li>
        <div className={TILE}>
          <p className="text-sm text-gray-600 dark:text-gray-400">Win rate</p>
          <p className="mt-1 text-3xl font-semibold">{winRate === null ? "–" : `${winRate}%`}</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Won ÷ (Won + Lost)</p>
        </div>
      </li>
    </ul>
  );
};

export default StatsTiles;
