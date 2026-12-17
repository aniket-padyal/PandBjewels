// The admin list of inquiries: number, date, buyer, country, products, status.
// Each row opens the inquiry's details page.
import Link from "next/link";
import InquiryStatusBadge from "@/components/admin/InquiryStatusBadge";
import { formatDateTime } from "@/lib/format";
import type { AdminInquiryRow } from "@/types/inquiry";

type Props = {
  inquiries: AdminInquiryRow[];
  emptyText: string;
};

const InquiryList = ({ inquiries, emptyText }: Props) => {
  if (inquiries.length === 0) {
    return <p className="py-12 text-center text-gray-600 dark:text-gray-400">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-gray-200 dark:divide-white/10 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16]">
      {inquiries.map((inquiry) => (
        <li key={inquiry.id}>
          <Link
            href={`/admin/inquiries/${inquiry.id}`}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <div className="min-w-0 flex-1">
              <p className="font-bold">
                <span className="mr-2 font-normal text-gray-500 dark:text-gray-400">#{inquiry.id}</span>
                {inquiry.name}
                {inquiry.company && (
                  <span className="font-normal text-gray-600 dark:text-gray-400"> · {inquiry.company}</span>
                )}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {formatDateTime(inquiry.created_at)} · {inquiry.country} · {inquiry.itemCount}{" "}
                {inquiry.itemCount === 1 ? "product" : "products"}
              </p>
            </div>
            <InquiryStatusBadge status={inquiry.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default InquiryList;
