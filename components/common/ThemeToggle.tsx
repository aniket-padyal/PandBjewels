"use client"; // Runs in the browser: it changes the page's theme on tap

// Light / dark mode switch: a round button with only an icon
// (moon in light mode, sun in dark mode). Used at the bottom of the
// website's menu card and in the admin header.
//
// The icon is picked with CSS (dark:hidden / dark:inline), not with
// React state. The server doesn't know the visitor's theme, so state could
// make the server HTML and the browser HTML differ (a "hydration error").
// CSS always shows the right one, from the very first frame.
import { useEffect } from "react";
import { applyTheme, getCurrentTheme, hasSavedTheme } from "@/lib/theme";

const MOON = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SUN = (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
    <circle cx="12" cy="12" r="4" />
    <path
      d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
      strokeLinecap="round"
    />
  </svg>
);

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
      // Border and hover use see-through black / white, so the button fits
      // both the cream menu card and the white admin header
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/15 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
    >
      {/* No words on screen, so screen readers get a hidden label (sr-only) */}
      <span className="dark:hidden">
        {MOON}
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="hidden dark:inline">
        {SUN}
        <span className="sr-only">Switch to light mode</span>
      </span>
    </button>
  );
};

export default ThemeToggle;
