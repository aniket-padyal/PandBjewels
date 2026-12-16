"use client"; // Runs in the browser: it changes the page's theme on tap

// "Dark mode / Light mode" switch, shown at the bottom of the menu card.
//
// The label and icon are picked with CSS (dark:hidden / dark:inline), not with
// React state. The server doesn't know the visitor's theme, so state could
// make the server HTML and the browser HTML differ (a "hydration error").
// CSS always shows the right one, from the very first frame.
import { useEffect } from "react";
import { applyTheme, getCurrentTheme, hasSavedTheme } from "@/lib/theme";

const ThemeToggle = () => {
  // Visitor hasn't chosen yet → follow their phone/computer live
  // (e.g. the phone switches to dark mode at sunset).
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!hasSavedTheme()) applyTheme(media.matches ? "dark" : "light", false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function toggle() {
    applyTheme(getCurrentTheme() === "dark" ? "light" : "dark", true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex w-full cursor-pointer items-center gap-3 py-2 text-lg hover:opacity-60 transition-opacity"
    >
      {/* Light mode now → offer dark (moon icon) */}
      <span className="flex items-center gap-3 dark:hidden">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Dark mode
      </span>

      {/* Dark mode now → offer light (sun icon) */}
      <span className="hidden items-center gap-3 dark:flex">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            strokeLinecap="round"
          />
        </svg>
        Light mode
      </span>
    </button>
  );
};

export default ThemeToggle;
