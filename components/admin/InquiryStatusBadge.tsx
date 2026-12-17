// The small coloured status label, e.g. "Sample sent"
import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/inquiry-status";
import type { InquiryStatus } from "@/types/inquiry";

const InquiryStatusBadge = ({ status }: { status: InquiryStatus }) => (
  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[status]}`}>
    {STATUS_LABELS[status]}
  </span>
);

export default InquiryStatusBadge;
