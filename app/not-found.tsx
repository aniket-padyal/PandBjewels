// The site-wide "Page not found" (404) page: shown for any address that
// doesn't exist, e.g. an old or mistyped link shared on WhatsApp.
// (Product pages have their own: app/products/[slug]/not-found.tsx.)
import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/common/Footer";
import Navbar from "@/components/common/Navbar";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const BUTTON =
  "inline-block rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]";

export default function NotFound() {
  return (
    <>
      <Navbar light />
      <main className="min-h-svh px-4 pt-28 text-center sm:px-8">
        <p className="pt-12 text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">404</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-gray-600 dark:text-gray-400">
          This page doesn&apos;t exist, or the link may be wrong. Our full catalogue is just one tap
          away.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className={BUTTON}>
            Open the catalogue
          </Link>
          <Link
            href="/contact"
            className="inline-block rounded border border-gray-300 px-5 py-2 hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10"
          >
            Contact us
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
