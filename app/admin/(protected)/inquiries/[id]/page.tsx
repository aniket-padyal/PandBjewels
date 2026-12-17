// /admin/inquiries/<id>: one inquiry. Buyer details with email / call /
// WhatsApp buttons, the message, the products asked for, the status and
// the owner's private notes.
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteInquiryButton from "@/components/admin/DeleteInquiryButton";
import InquiryNotesForm from "@/components/admin/InquiryNotesForm";
import InquiryStatusBadge from "@/components/admin/InquiryStatusBadge";
import InquiryStatusForm from "@/components/admin/InquiryStatusForm";
import { getInquiryForAdmin } from "@/lib/admin-inquiries";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime, formatPriceRange } from "@/lib/format";
import { buyerWhatsAppLink } from "@/lib/whatsapp";
import { updateInquiryNotes, updateInquiryStatus } from "../actions";

type Props = {
  params: Promise<{ id: string }>;
};

const CARD = "rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5 sm:p-6";
const CONTACT_BUTTON =
  "rounded border border-gray-300 dark:border-white/20 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-white/10";

export default async function AdminInquiryPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  // Only whole numbers can be inquiry numbers
  const inquiryId = /^\d{1,12}$/.test(id) ? Number(id) : null;
  if (!inquiryId) notFound();

  const inquiry = await getInquiryForAdmin(inquiryId);
  if (!inquiry) notFound();

  const totalPieces = inquiry.items.reduce((sum, item) => sum + item.quantity, 0);

  // Contact links. encodeURIComponent keeps spaces and symbols safe in a link.
  const subject = `Your inquiry #${inquiry.id} with Ani e&i`;
  // ? & # % in an email address would break the mailto link, so they're encoded
  const safeEmail = inquiry.email.replace(/[?&#%]/g, (char) => encodeURIComponent(char));
  // "Email" opens the device's own mail app (on phones: the Gmail / Mail app).
  // Laptops often have no mail app set up, so "Gmail" opens Gmail's
  // "new message" window in the browser, with the address and subject filled in.
  const emailHref = `mailto:${safeEmail}?subject=${encodeURIComponent(subject)}`;
  const gmailHref = `https://mail.google.com/mail/?${new URLSearchParams({
    view: "cm",
    fs: "1",
    to: inquiry.email,
    su: subject,
  }).toString()}`;
  const callHref = `tel:${inquiry.phone.replace(/[^\d+]/g, "")}`;
  const whatsappHref = buyerWhatsAppLink(
    inquiry.phone,
    inquiry.country,
    `Hello ${inquiry.name}, thank you for your inquiry #${inquiry.id} with Ani e&i.`,
  );

  return (
    <>
      <Link href="/admin/inquiries" className="text-sm text-gray-600 dark:text-gray-400 hover:underline">
        ← Inquiries
      </Link>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">Inquiry #{inquiry.id}</h1>
        <InquiryStatusBadge status={inquiry.status} />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Received {formatDateTime(inquiry.created_at)}
        {inquiry.updated_at && ` · Last changed ${formatDateTime(inquiry.updated_at)}`}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        {/* Left: what the buyer sent (it can't be changed) */}
        <div className="space-y-6">
          <section className={CARD}>
            <h2 className="text-lg font-bold">Buyer</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-gray-500 dark:text-gray-400">Name</dt>
              <dd>{inquiry.name}</dd>
              <dt className="text-gray-500 dark:text-gray-400">Company</dt>
              <dd>{inquiry.company ?? "—"}</dd>
              <dt className="text-gray-500 dark:text-gray-400">Country</dt>
              <dd>{inquiry.country}</dd>
              <dt className="text-gray-500 dark:text-gray-400">Phone</dt>
              <dd>{inquiry.phone}</dd>
              <dt className="text-gray-500 dark:text-gray-400">Email</dt>
              <dd className="break-all">{inquiry.email}</dd>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={emailHref} className={CONTACT_BUTTON}>
                Email
              </a>
              <a href={gmailHref} target="_blank" rel="noopener noreferrer" className={CONTACT_BUTTON}>
                Gmail ↗
              </a>
              <a href={callHref} className={CONTACT_BUTTON}>
                Call
              </a>
              {whatsappHref && (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={CONTACT_BUTTON}>
                  WhatsApp ↗
                </a>
              )}
            </div>
            {!whatsappHref && (
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                No WhatsApp button: the phone number has no country code.
              </p>
            )}
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-bold">Message</h2>
            {inquiry.message ? (
              // whitespace-pre-line keeps the buyer's line breaks
              <p className="mt-3 whitespace-pre-line wrap-break-word text-sm">{inquiry.message}</p>
            ) : (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">No message.</p>
            )}
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-bold">
              Products ({inquiry.items.length}) · {totalPieces.toLocaleString("en-IN")} pieces
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Prices as shown to the buyer when they sent the inquiry.
            </p>
            <ul className="mt-3 divide-y divide-gray-200 dark:divide-white/10">
              {inquiry.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-sm">
                  <div className="min-w-0">
                    {item.product_id ? (
                      <Link href={`/admin/products/${item.product_id}`} className="font-bold underline hover:text-gray-600 dark:hover:text-gray-300">
                        {item.product_name}
                      </Link>
                    ) : (
                      <span className="font-bold">
                        {item.product_name}{" "}
                        <span className="font-normal text-gray-500 dark:text-gray-400">(deleted)</span>
                      </span>
                    )}
                    {item.product_code && (
                      <span className="ml-2 text-gray-500 dark:text-gray-400">{item.product_code}</span>
                    )}
                    <p className="text-gray-600 dark:text-gray-400">
                      {formatPriceRange(item.price_min_paise, item.price_max_paise, item.contact_for_price)}
                    </p>
                  </div>
                  <span className="whitespace-nowrap font-bold">{item.quantity.toLocaleString("en-IN")} pcs</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: the owner's tracking (status + notes) */}
        <div className="space-y-6">
          <section className={CARD}>
            <h2 className="text-lg font-bold">Status</h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">New → Contacted → Sample sent → Won or Lost</p>
            <div className="mt-3">
              <InquiryStatusForm action={updateInquiryStatus.bind(null, inquiry.id)} currentStatus={inquiry.status} />
            </div>
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-bold">Owner notes</h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Private: only admins see these.</p>
            <div className="mt-3">
              <InquiryNotesForm action={updateInquiryNotes.bind(null, inquiry.id)} currentNotes={inquiry.owner_notes} />
            </div>
          </section>

          {/* Red box: deleting can't be undone */}
          <section className="rounded-lg border border-red-700/30 dark:border-red-400/30 p-5">
            <h2 className="font-bold">Delete inquiry</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              For spam or test inquiries. Removes it for good, and it no longer counts in the stats.
              To close a real lead, set the status to &quot;Lost&quot; instead.
            </p>
            <div className="mt-4">
              <DeleteInquiryButton inquiryId={inquiry.id} buyerName={inquiry.name} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
