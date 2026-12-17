// Root layout: replaces the old index.html + src/main.jsx.
// Every page on the site is rendered inside this <html><body>.
import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { BUSINESS } from "@/lib/business-info";
import { SITE_DESCRIPTION } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/theme";

// next/font downloads the fonts at build time and serves them from our own site
// (faster than loading from Google, and no flash of the wrong font).
// "variable" creates a CSS variable we use in globals.css.
const headingFont = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--heading-font",
});

const bodyFont = Inter({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--body-font",
});

// Page <title>, description, share preview and favicon for the whole site.
// metadataBase: turns "/products/x" into "https://www.yourdomain.com/products/x"
// (share previews need full addresses). It comes from NEXT_PUBLIC_SITE_URL.
// title.template: pages only give their own part ("Catalogue"), the
// layout adds " | Ani e&i", so every tab title looks the same.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BUSINESS.name} | Wholesale imitation jewellery`,
    template: `%s | ${BUSINESS.name}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: BUSINESS.name,
    locale: "en_IN",
    url: "/",
    title: `${BUSINESS.name} | Wholesale imitation jewellery`,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/diamond.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the theme script below may add class="dark" to
    // <html> before React loads. That difference is expected, so React shouldn't warn.
    <html
      lang="en"
      className={`${headingFont.variable} ${bodyFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets light/dark mode BEFORE the page is drawn (no white flash). See lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* Light mode keeps the browser defaults; dark mode: warm near-black + cream text */}
      <body className="dark:bg-[#14130f] dark:text-[#E8E2D0]">{children}</body>
    </html>
  );
}
