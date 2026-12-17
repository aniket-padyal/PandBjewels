// The five inquiry statuses in one place: their order, names and colours.
// The database only accepts these five values (see 003_inquiry_tables.sql).
import type { InquiryStatus } from "@/types/inquiry";

// In the order an inquiry usually moves through them
export const INQUIRY_STATUSES: InquiryStatus[] = ["new", "contacted", "sample_sent", "won", "lost"];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  sample_sent: "Sample sent",
  won: "Won",
  lost: "Lost",
};

// Tailwind classes for the small coloured label (light and dark mode)
export const STATUS_BADGE_CLASSES: Record<InquiryStatus, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  contacted: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  sample_sent: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  won: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  lost: "bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300",
};

// Stronger colours for the small dot on the stats tiles (a pale dot is hard to see)
export const STATUS_DOT_CLASSES: Record<InquiryStatus, string> = {
  new: "bg-blue-600 dark:bg-blue-400",
  contacted: "bg-amber-500 dark:bg-amber-400",
  sample_sent: "bg-purple-600 dark:bg-purple-400",
  won: "bg-green-600 dark:bg-green-400",
  lost: "bg-gray-500 dark:bg-gray-400",
};

// Is this text one of the five statuses? (for values from forms and web addresses)
export function isInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === "string" && (INQUIRY_STATUSES as string[]).includes(value);
}

export const OWNER_NOTES_MAX = 5000;
