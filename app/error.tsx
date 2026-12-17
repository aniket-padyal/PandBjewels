"use client"; // Error screens must run in the browser (React rule)

// The site-wide error screen: shown if a page crashes and it has no error
// screen of its own (the catalogue and the admin panel have their own).
// It replaces the page AND its layout, so it shows the navbar and footer itself.
import { useEffect } from "react";
import Link from "next/link";
import Footer from "@/components/common/Footer";
import Navbar from "@/components/common/Navbar";

type Props = {
  error: unknown;
  retry: () => void; // tries to load the page again
};

export default function SiteError({ error, retry }: Props) {
  useEffect(() => {
    // Details in the browser console, for debugging.
    // (In production, Next.js hides the real message from visitors.)
    console.error(error);
  }, [error]);

  return (
    <>
      <Navbar light />
      <main className="min-h-svh px-4 pt-28 pb-16 text-center sm:px-8">
        <h1 className="pt-12 text-3xl sm:text-4xl">Something went wrong</h1>
        <p className="mx-auto mt-3 max-w-md text-gray-600 dark:text-gray-400">
          Sorry, this page couldn&apos;t load. Please try again in a moment.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded border border-gray-300 px-5 py-2 hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10"
          >
            Go to the homepage
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
