// A simple ranked list with a bar behind each count, used for
// "Most inquired products" and "Buyer countries". Plain HTML + Tailwind:
// easy to read on a phone, and every number is written out (no guessing
// from the bar's length).
import Link from "next/link";

export type BarListItem = {
  key: string;
  label: string;
  detail?: string; // small grey text under the label
  value: number; // decides the bar length
  valueText: string; // what is written, e.g. "4 inquiries"
  href?: string; // makes the label a link
};

type Props = {
  items: BarListItem[];
  emptyText: string;
};

const StatsBarList = ({ items, emptyText }: Props) => {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-600 dark:text-gray-400">{emptyText}</p>;
  }

  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ol className="space-y-3">
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <div className="min-w-0">
              {item.href ? (
                <Link href={item.href} className="font-medium underline-offset-2 hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium">{item.label}</span>
              )}
              {item.detail && <span className="ml-2 text-gray-500 dark:text-gray-400">{item.detail}</span>}
            </div>
            <span className="whitespace-nowrap text-gray-700 dark:text-gray-300">{item.valueText}</span>
          </div>
          {/* The bar: width = this value compared with the biggest one */}
          <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-gray-100 dark:bg-white/5">
            <div
              className="h-2 rounded-full bg-[#257de0] dark:bg-[#338ced]"
              style={{ width: `${Math.max((item.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
};

export default StatsBarList;
