// Light / dark mode.
//
// How it works:
// - Dark mode is ON when the <html> tag has the class "dark".
//   Tailwind's `dark:` classes (e.g. dark:bg-black) only apply then.
// - The visitor's choice is saved in the browser (localStorage) under "theme".
// - No saved choice → follow the phone/computer setting (prefers-color-scheme).

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

// Runs in <head> BEFORE the page is drawn (see app/layout.tsx), so a
// dark-mode visitor never sees a white flash. Plain old JavaScript on purpose:
// it runs before React and our code are loaded.
// try/catch: localStorage can be blocked (e.g. some private browsing modes).
export const themeScript = `(function(){try{
var t=localStorage.getItem("${THEME_STORAGE_KEY}");
if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
document.documentElement.classList.toggle("dark",t==="dark");
}catch(e){}})()`;

// Browser only: the theme the page is showing right now
export function getCurrentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// Browser only: has the visitor ever tapped the switch?
export function hasSavedTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark";
  } catch {
    return false;
  }
}

// Browser only: show this theme. save = also remember it for next visits.
export function applyTheme(theme: Theme, save: boolean) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  if (save) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Can't save (storage blocked): the switch still works for this visit.
    }
  }
}
