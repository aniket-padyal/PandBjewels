// The website's full address, e.g. "https://www.yourdomain.com" (no / at the end).
// Needed wherever a link leaves the website, like the product link in a
// WhatsApp message. Set NEXT_PUBLIC_SITE_URL in .env.local / Vercel;
// on your laptop it falls back to the local dev address.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
  /\/+$/,
  "",
);
