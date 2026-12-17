// /terms: the rules for using the website and for wholesale orders.
// Written as a starting point, not legal advice: have it checked before launch.
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS, ORDERING, RETURNS } from "@/lib/business-info";

export const metadata: Metadata = pageMetadata({
  title: "Terms and conditions",
  description: `The terms for using the ${BUSINESS.name} website and placing wholesale orders.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <InfoPage title="Terms and conditions" updated={BUSINESS.policiesUpdated}>
      <p>
        These terms apply to this website and to orders placed with {BUSINESS.legalName}, {BUSINESS.city},{" "}
        {BUSINESS.country}. By using the website or sending an inquiry, you accept them.
      </p>

      <h2>1. Wholesale only</h2>
      <p>
        We sell to businesses (shops, resellers, distributors) in lots. Each design has a minimum order
        quantity (MOQ) and lot size, shown on its page.
      </p>

      <h2>2. Imitation jewellery</h2>
      <p>
        All our products are <strong>imitation (artificial) jewellery</strong>. They are not made of real
        gold, silver, diamonds or precious stones, even when a design looks like it. Words like
        &quot;gold-plated&quot; describe the finish, not the metal.
      </p>

      <h2>3. Catalogue, prices and quotes</h2>
      <ul>
        <li>The catalogue is not an offer to sell. Sending an inquiry doesn&apos;t create an order.</li>
        <li>
          Prices on the website are a range per piece and can change. The price is fixed only in our
          written quote, for the time stated in it.
        </li>
        <li>Prices don&apos;t include shipping, and taxes (GST) are added as applicable.</li>
        <li>Photos are as accurate as possible, but colours can look different on screens.</li>
      </ul>

      <h2>4. Orders and payment</h2>
      <ul>
        <li>An order is confirmed when we receive the advance payment ({ORDERING.advancePercent}%).</li>
        <li>The balance is paid before dispatch.</li>
        <li>Only pay to the bank account or UPI ID we confirm to you in writing.</li>
        <li>
          Once we have arranged or packed your order, it can&apos;t be cancelled, and the advance
          can&apos;t be refunded.
        </li>
      </ul>

      <h2>5. Order time and delivery</h2>
      <ul>
        <li>Ready to send: {ORDERING.readyTime}. Delivery dates are estimates, not guarantees.</li>
        <li>{ORDERING.dispatch}</li>
        <li>Once we hand the parcel to the courier or transporter, the risk passes to the buyer.</li>
      </ul>

      <h2>6. Damaged or wrong pieces</h2>
      <p>
        Please check the parcel on arrival. Report damaged, missing or wrong pieces within{" "}
        {RETURNS.reportWithinHours} hours of delivery
        {RETURNS.unboxingVideoNeeded && ", with an unboxing video that shows the sealed parcel being opened"}
        . We will replace the pieces or refund them. We don&apos;t accept returns for change of mind.
        Small differences between pieces are normal and not a defect.
      </p>

      <h2>7. Samples</h2>
      <p>
        Samples follow our <Link href="/sample-policy">sample policy</Link>.
      </p>

      <h2>8. Photos and text</h2>
      <p>
        The photos and text on this website belong to {BUSINESS.legalName} or are used with permission.
        Please don&apos;t copy them without our written permission. Buyers may use our product photos to
        sell the pieces they bought from us.
      </p>

      <h2>9. Liability</h2>
      <p>
        Our liability for any order is limited to the amount paid for that order. We are not responsible
        for delays caused by events outside our control (e.g. strikes, natural disasters, courier
        delays).
      </p>

      <h2>10. Law and disputes</h2>
      <p>
        These terms follow the laws of India. Any dispute will be handled by the courts in{" "}
        {BUSINESS.city}, {BUSINESS.state}.
      </p>

      <h2>11. Contact</h2>
      <p>
        Questions about these terms? <Link href="/contact">Contact us</Link>. See also our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    </InfoPage>
  );
}
