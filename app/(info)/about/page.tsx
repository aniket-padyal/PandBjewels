// /about: who we are, what we sell, why buyers trust us, and real photos
// of the business. The business is a TRADER: it buys imitation jewellery
// from manufacturers and sells it wholesale (it doesn't make it).
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InfoPage from "@/components/info/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS, BUSINESS_PHOTOS } from "@/lib/business-info";

export const metadata: Metadata = pageMetadata({
  title: "About us",
  description: `${BUSINESS.name} is an imitation jewellery wholesaler in ${BUSINESS.city}, ${BUSINESS.country}, supplying shops and resellers in bulk lots since ${BUSINESS.since}.`,
  path: "/about",
});

export default function AboutPage() {
  const years = new Date().getFullYear() - BUSINESS.since;

  return (
    <InfoPage
      title="About us"
      intro={`Wholesale imitation jewellery from ${BUSINESS.city}, supplied in bulk lots to shops and resellers.`}
    >
      <h2>Who we are</h2>
      <p>
        {BUSINESS.name} has been supplying imitation jewellery since {BUSINESS.since}
        {years > 0 && ` (${years} ${years === 1 ? "year" : "years"})`}. We are based in {BUSINESS.city},{" "}
        {BUSINESS.state}. We source designs from trusted manufacturers and sell them wholesale: every
        design is sold in lots, with a minimum order quantity (MOQ).
      </p>

      <h2>What we sell</h2>
      <ul>
        {BUSINESS.specialities.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        Our catalogue has <strong>{BUSINESS.designCount} designs</strong>
        {BUSINESS.buyerCount && (
          <>
            , and <strong>{BUSINESS.buyerCount} shops and resellers</strong> buy from us
          </>
        )}
        . New designs are added regularly.
      </p>

      <h2>Why buyers work with us</h2>
      <ul>
        <li>We work with manufacturers we know, so you get good quality at wholesale prices.</li>
        <li>Every lot is checked before it is packed.</li>
        <li>
          You can order <Link href="/sample-policy">samples</Link> before placing a bulk order.
        </li>
        <li>You talk directly to the owner, by phone, WhatsApp or email.</li>
      </ul>

      {BUSINESS_PHOTOS.length > 0 && (
        <>
          <h2>Our business</h2>
          <ul className="mt-4! grid list-none! grid-cols-1 gap-4 pl-0! sm:grid-cols-2">
            {BUSINESS_PHOTOS.map((photo) => (
              <li key={photo.src} className="relative aspect-4/3 overflow-hidden rounded-lg bg-gray-100 dark:bg-white/5">
                {/* next/image makes the file smaller and only loads it when scrolled near */}
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 384px, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Start an inquiry</h2>
      <p>
        Browse the <Link href="/products">catalogue</Link>, add the designs you like to your inquiry
        basket and send one quote request. See <Link href="/how-to-order">how to order</Link>, or{" "}
        <Link href="/contact">contact us</Link> directly.
      </p>
    </InfoPage>
  );
}
