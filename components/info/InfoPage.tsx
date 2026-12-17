// The shared look of the trust pages (About, How to order, Sample policy,
// Contact, Privacy, Terms): title, short intro, optional "Last updated"
// date, and the text in a comfortable reading width.
//
// The text inside is plain HTML (h2, p, ul, li, a, strong). The classes on
// the wrapper style all of them in one place, so the pages stay simple.
import { BUSINESS_INFO_IS_DRAFT } from "@/lib/business-info";
import { formatDateText } from "@/lib/india-dates";

type Props = {
  title: string;
  intro?: string;
  updated?: string; // "YYYY-MM-DD"
  children: React.ReactNode;
};

const TEXT_STYLES = [
  "text-gray-700 dark:text-gray-300 leading-relaxed",
  "[&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:text-gray-900 dark:[&_h2]:text-[#E8E2D0]",
  "[&_h3]:mt-6 [&_h3]:font-bold [&_h3]:text-gray-900 dark:[&_h3]:text-[#E8E2D0]",
  "[&_p]:mt-3",
  "[&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
  "[&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5",
  // Only links inside text are underlined (not buttons like "Ask on WhatsApp").
  // The ! is needed: globals.css removes the underline from every link.
  "[&_p_a]:underline! [&_li_a]:underline! [&_dd_a]:underline!",
  "[&_p_a]:underline-offset-2 [&_li_a]:underline-offset-2 [&_dd_a]:underline-offset-2",
  "[&_p_a:hover]:text-gray-900 [&_li_a:hover]:text-gray-900 [&_dd_a:hover]:text-gray-900",
  "dark:[&_p_a:hover]:text-white dark:[&_li_a:hover]:text-white dark:[&_dd_a:hover]:text-white",
  "[&_strong]:text-gray-900 dark:[&_strong]:text-[#E8E2D0]",
].join(" ");

const InfoPage = ({ title, intro, updated, children }: Props) => (
  <article className="mx-auto max-w-3xl px-4 pb-8 sm:px-8">
    {BUSINESS_INFO_IS_DRAFT && (
      // Reminder until the owner confirms the details in lib/business-info.ts
      <p role="note" className="mb-6 rounded bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
        Draft: some details on this page are examples and still need to be confirmed.
      </p>
    )}

    <h1 className="text-4xl sm:text-5xl">{title}</h1>
    {intro && <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">{intro}</p>}
    {updated && (
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Last updated: {formatDateText(updated)}</p>
    )}

    <div className={`mt-8 ${TEXT_STYLES}`}>{children}</div>
  </article>
);

export default InfoPage;
