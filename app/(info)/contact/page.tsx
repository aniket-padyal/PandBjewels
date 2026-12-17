// /contact: email, phone, WhatsApp, address and working hours.
// No contact form on purpose: quote requests go through the inquiry basket,
// which already has spam protection.
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import WhatsAppButton from "@/components/products/WhatsAppButton";
import { BUSINESS, CONTACT_EMAIL, CONTACT_PHONE_TEXT } from "@/lib/business-info";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Contact ${BUSINESS.name}, imitation jewellery wholesaler in ${BUSINESS.city}, ${BUSINESS.country}: phone, WhatsApp and email.`,
  path: "/contact",
});

export default function ContactPage() {
  const place = [BUSINESS.address, `${BUSINESS.city}, ${BUSINESS.state}`, BUSINESS.country].filter(Boolean);

  return (
    <InfoPage title="Contact us" intro="Questions, quotes or samples: talk to us directly.">
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-[auto_1fr]">
        {CONTACT_PHONE_TEXT && WHATSAPP_NUMBER && (
          <>
            <dt className="font-bold text-gray-900 dark:text-[#E8E2D0]">Phone / WhatsApp</dt>
            <dd>
              <a href={`tel:+${WHATSAPP_NUMBER}`}>{CONTACT_PHONE_TEXT}</a>
            </dd>
          </>
        )}
        {CONTACT_EMAIL && (
          <>
            <dt className="font-bold text-gray-900 dark:text-[#E8E2D0]">Email</dt>
            <dd className="break-all">
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </dd>
          </>
        )}
        <dt className="font-bold text-gray-900 dark:text-[#E8E2D0]">Address</dt>
        <dd>
          {place.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </dd>
        <dt className="font-bold text-gray-900 dark:text-[#E8E2D0]">Working hours</dt>
        <dd>{BUSINESS.workingHours}</dd>
        {BUSINESS.gstNumber && (
          <>
            <dt className="font-bold text-gray-900 dark:text-[#E8E2D0]">GST number</dt>
            <dd>{BUSINESS.gstNumber}</dd>
          </>
        )}
      </dl>

      <div className="mt-8">
        <WhatsAppButton message={`Hello ${BUSINESS.name}, I have a question about wholesale orders.`} />
      </div>

      <h2>Want a quote?</h2>
      <p>
        The fastest way is to add the designs you need to your inquiry basket in the{" "}
        <Link href="/products">catalogue</Link> and send one inquiry: we get all the details at once and
        reply with a quote. See <Link href="/how-to-order">how to order</Link>.
      </p>
    </InfoPage>
  );
}
