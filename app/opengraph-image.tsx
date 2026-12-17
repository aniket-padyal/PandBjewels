// The default share preview image (1200 × 630), shown when a link to the
// site is shared on WhatsApp, Facebook, LinkedIn… Product pages use the
// product's own photo instead (see app/products/[slug]/page.tsx).
//
// Next.js draws this picture from the HTML-like code below (ImageResponse,
// built into Next.js: no extra library) and serves it at /opengraph-image.
import { ImageResponse } from "next/og";
import { BUSINESS } from "@/lib/business-info";

export const alt = `${BUSINESS.name}: wholesale imitation jewellery`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      // Only a few CSS features work here: flexbox, colours, sizes, borders.
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#E8E2D0", // the site's cream
          color: "#1c1a16",
          border: "24px solid #1c1a16",
        }}
      >
        <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -4 }}>{BUSINESS.name}</div>
        <div style={{ marginTop: 24, fontSize: 48 }}>Wholesale imitation jewellery</div>
        <div style={{ marginTop: 40, fontSize: 32, color: "#5b5547" }}>
          {`${BUSINESS.city}, ${BUSINESS.country} · Bulk lots for shops and resellers`}
        </div>
      </div>
    ),
    size,
  );
}
