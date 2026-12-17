// /sample-policy: how buyers can get samples before a bulk order
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS, SAMPLES } from "@/lib/business-info";

export const metadata: Metadata = pageMetadata({
  title: "Sample policy",
  description: `How to order samples from ${BUSINESS.name} before placing a wholesale order.`,
  path: "/sample-policy",
});

export default function SamplePolicyPage() {
  return (
    <InfoPage
      title="Sample policy"
      intro="See and feel the quality before you order in bulk."
    >
      <h2>How it works</h2>
      <ol>
        <li>
          Send an <Link href="/how-to-order">inquiry</Link> for the designs you like, and mention in the
          message that you would like samples.
        </li>
        <li>We confirm the designs and the sample cost.</li>
        <li>
          {SAMPLES.paid ? "You pay for the samples and courier, and we" : "We"} send them within{" "}
          {SAMPLES.dispatchTime}.
        </li>
      </ol>

      <h2>The rules</h2>
      <ul>
        <li>
          Up to <strong>{SAMPLES.maxDesigns} designs</strong> per sample request, one piece of each.
        </li>
        <li>
          {SAMPLES.paid
            ? "Samples are paid at the wholesale price per piece."
            : "Samples are free of charge."}
        </li>
        {SAMPLES.paid && SAMPLES.adjustedAgainstOrder && (
          <li>
            The sample cost is <strong>adjusted against your first bulk order</strong> of those designs.
          </li>
        )}
        <li>
          Courier charges are paid {SAMPLES.courierPaidBy === "buyer" ? "by the buyer" : "by us"}.
        </li>
        <li>Samples are not returnable.</li>
      </ul>

      <h2>Good to know</h2>
      <ul>
        <li>Bulk pieces match the sample in design and finish. Small differences between pieces are normal.</li>
        <li>Colours on screens can look a little different from the real piece.</li>
      </ul>
    </InfoPage>
  );
}
