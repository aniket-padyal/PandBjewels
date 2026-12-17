// /how-to-order: the steps from browsing to delivery, MOQ and lots explained,
// payment and delivery
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS, ORDERING, RETURNS } from "@/lib/business-info";

export const metadata: Metadata = pageMetadata({
  title: "How to order",
  description: `How to order wholesale imitation jewellery from ${BUSINESS.name}: send an inquiry, get a quote, order samples, pay the advance and receive your lot.`,
  path: "/how-to-order",
});

export default function HowToOrderPage() {
  return (
    <InfoPage
      title="How to order"
      intro="We sell wholesale, in lots. There is no online payment: you send an inquiry, we send you a quote."
    >
      <h2>Step by step</h2>
      <ol>
        <li>
          <strong>Browse the catalogue.</strong> Each design shows its MOQ, lot size and price range per
          piece. <Link href="/products">Open the catalogue</Link>.
        </li>
        <li>
          <strong>Add designs to your inquiry basket</strong> and set how many pieces you need of each.
        </li>
        <li>
          <strong>Send one inquiry</strong> with your name, company, country, phone and email. It&apos;s free
          and doesn&apos;t commit you to anything.
        </li>
        <li>
          <strong>We reply with a quote</strong>, usually within one working day, by phone, WhatsApp or
          email.
        </li>
        <li>
          <strong>Order samples (optional)</strong> to check the quality first. See the{" "}
          <Link href="/sample-policy">sample policy</Link>.
        </li>
        <li>
          <strong>Confirm the order and pay the advance</strong> ({ORDERING.advancePercent}%). We get
          your order ready once it arrives.
        </li>
        <li>
          <strong>Pay the balance and receive your lot.</strong> We send photos before dispatch, and
          share the tracking details.
        </li>
      </ol>

      <h2>MOQ and lot size</h2>
      <p>
        <strong>MOQ (minimum order quantity)</strong> is the smallest number of pieces you can order of one
        design. <strong>Lot size</strong> is how many pieces come together in one pack. You can order the
        MOQ, or more in steps of one lot.
      </p>
      <p>
        Example: MOQ 24, lot size 12 → you can order 24, 36, 48, … pieces.
      </p>

      <h2>Prices</h2>
      <p>
        Prices on the website are a range per piece. The final price depends on the quantity, finish
        and packing, and is fixed in our written quote. Some designs show &quot;Contact for price&quot;.
      </p>

      <h2>Payment</h2>
      <p>
        {ORDERING.advancePercent}% advance to confirm the order, the remaining{" "}
        {100 - ORDERING.advancePercent}% before dispatch. We accept:
      </p>
      <ul>
        {ORDERING.paymentMethods.map((method) => (
          <li key={method}>{method}</li>
        ))}
      </ul>
      <p>
        Only pay to the bank account or UPI ID we share with you in writing. If you get payment details
        from anyone else, please call us first.
      </p>

      <h2>Order time and delivery</h2>
      <ul>
        <li>Ready to send: {ORDERING.readyTime}.</li>
        <li>{ORDERING.dispatch}</li>
        <li>
          {ORDERING.shipsAbroad
            ? "We ship within India and abroad."
            : "We currently ship within India. For export orders, please contact us."}
        </li>
      </ul>

      <h2>Damaged or wrong pieces</h2>
      <p>
        Please check your parcel on arrival and tell us within {RETURNS.reportWithinHours} hours
        {RETURNS.unboxingVideoNeeded && ", with an unboxing video"}. We will replace or refund the
        damaged or wrong pieces. Details are in our <Link href="/terms">terms</Link>.
      </p>
    </InfoPage>
  );
}
