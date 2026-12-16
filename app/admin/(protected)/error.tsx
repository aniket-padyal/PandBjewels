"use client"; // Error screens must run in the browser (React rule)

// Shown if an admin page or admin action fails (e.g. Supabase is down).
import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void; // tries to load the page again
};

export default function AdminError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        The change may not have been saved. Please try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 cursor-pointer rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
      >
        Try again
      </button>
    </section>
  );
}
