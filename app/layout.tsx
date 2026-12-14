// Root layout: replaces the old index.html + src/main.jsx.
// Every page on the site is rendered inside this <html><body>.
import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";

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

// Page <title> and favicon (was in index.html)
export const metadata: Metadata = {
  title: "Ani-e&i",
  icons: { icon: "/diamond.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
