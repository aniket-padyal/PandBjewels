// Page titles, descriptions and share previews (Open Graph) in one place.
//
// Open Graph = the tags WhatsApp, Facebook, LinkedIn… read to build the
// preview card (photo + title + text) when someone shares a link.
import type { Metadata } from "next";
import { BUSINESS } from "@/lib/business-info";

// Shown on Google and in share previews when a page has no text of its own.
// A trader: we sell wholesale, we don't make the jewellery.
export const SITE_DESCRIPTION = `Wholesale imitation jewellery from ${BUSINESS.city}, ${BUSINESS.country}: necklace sets, kanthi mala, bangles and more, in bulk lots for shops and resellers. Send one inquiry, get a quote.`;

// The default preview image (made by app/opengraph-image.tsx)
const DEFAULT_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${BUSINESS.name}: wholesale imitation jewellery` };

type PageSeo = {
  title: string; // e.g. "About us"; " | Ani e&i" is added by the layout
  description: string;
  path: string; // the page's own address, e.g. "/about" (its "canonical" address)
  image?: { url: string; alt: string }; // own preview photo (product pages)
};

// The metadata for one page. Setting openGraph on a page REPLACES the
// layout's openGraph, so everything it needs is filled in here again.
export function pageMetadata({ title, description, path, image }: PageSeo): Metadata {
  const fullTitle = `${title} | ${BUSINESS.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: BUSINESS.name,
      locale: "en_IN",
      url: path,
      title: fullTitle,
      description,
      images: [image ?? DEFAULT_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image?.url ?? DEFAULT_IMAGE.url],
    },
  };
}
