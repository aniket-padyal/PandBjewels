// Dates as plain "YYYY-MM-DD" text, counted in Indian time.
// India has no summer time: it's always UTC+05:30, so a day in India
// starts at "<date>T00:00:00+05:30".

const DATE_TEXT = /^\d{4}-\d{2}-\d{2}$/;

// Is this a real date like "2026-12-17"? (not "2026-02-31")
export function isDateText(value: string): boolean {
  if (!DATE_TEXT.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Today's date in India, e.g. "2026-12-17"
export function todayInIndia(): string {
  // "en-CA" happens to format dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

// "2026-12-17" + 1 → "2026-12-18" (works across months and years)
export function addDays(dateText: string, days: number): string {
  const date = new Date(`${dateText}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// How many days from one date to another ("2026-12-01" → "2026-12-17" = 16)
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

// The moment a day starts in India, for database filters
export function startOfDayInIndia(dateText: string): string {
  return `${dateText}T00:00:00+05:30`;
}

// "2026-12-17" → "17 Dec 2026" (withYear false → "17 Dec")
export function formatDateText(dateText: string, withYear = true): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC", // the text is already a date: don't shift it
  }).format(new Date(`${dateText}T00:00:00Z`));
}

// "17 Nov – 17 Dec 2026", or "17 Nov 2025 – 17 Dec 2026" across years
export function formatDateRange(from: string, to: string): string {
  if (from === to) return formatDateText(from);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${formatDateText(from, !sameYear)} – ${formatDateText(to)}`;
}
