"use client"; // Error screens must run in the browser (React rule)

// Shown automatically by Next.js if page.tsx throws,
// e.g. Supabase is down or the env variables are missing.
import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void; // tries to load the page again
};

export default function ProductsError({ error, retry }: Props) {
  useEffect(() => {
    // Shows the details in the browser console, for debugging.
    // (In production, Next.js hides the real message from visitors.)
    console.error(error);
  }, [error]);

  return (
    <section className="px-4 sm:px-8 py-16 text-center">
      <h1 className="text-3xl sm:text-4xl">Couldn&apos;t load products</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Something went wrong on our side. Please try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
      >
        Try again
      </button>
    </section>
  );
}
