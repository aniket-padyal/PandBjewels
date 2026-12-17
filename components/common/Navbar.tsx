"use client"; // Runs in the browser: it remembers whether the menu is open

// Top bar: logo on the left, basket icon + menu button on the right.
// Tapping the button turns ☰ into ✕ (animated, the button doesn't move),
// and a cream menu card grows out of the button. Closing shrinks it back in.
// <Link> renders a normal <a> tag, but moves between pages without a full reload.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NAVBAR } from "@/lib/constants";
import ThemeToggle from "@/components/common/ThemeToggle";
import { useBasket } from "@/lib/use-basket";

// Colours of the menu card AND the round button (they must match so the card
// looks like it grows out of the button). Cream in light mode, dark brown in dark mode.
const MENU_COLOURS = "bg-[#E8E2D0] text-gray-900 dark:bg-[#24221c] dark:text-[#E8E2D0]";

type Props = {
  // The homepage navbar is fully transparent with cream text, on top of the dark hero photos.
  // Pages with a light background (e.g. /products) pass `light`: a see-through
  // white bar with a blur and dark text, otherwise the cream text would be invisible.
  light?: boolean;
};

const Navbar = ({ light = false }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close after tapping a link, the logo or outside the menu
  const close = () => setIsOpen(false);

  // While the menu is open, the Esc key closes it
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus(); // keyboard focus back on the menu button
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Homepage only: has the visitor scrolled past the hero photos?
  // Below the hero the page is light, so the cream logo would be invisible:
  // the bar then switches to the same light style as the other pages.
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (light) return; // light pages are always light, nothing to watch

    // The hero is one screen tall. 88 = the bar's height, so the bar
    // changes just as its bottom edge leaves the photos.
    const check = () => setPastHero(window.scrollY > window.innerHeight - 88);
    check(); // also right away (e.g. page reloaded halfway down)
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [light]);

  // Use the light style on light pages, and on the homepage below the hero
  const solid = light || pastHero;

  // How many products are in the inquiry basket (0 while the page first loads)
  const basketCount = useBasket().items.length;

  // The count bubble: dark on the light bar, cream on the homepage's dark photos
  const badgeColours = solid
    ? "bg-gray-900 text-white dark:bg-[#E8E2D0] dark:text-gray-900"
    : "bg-[#E8E2D0] text-gray-900";

  // Text colour of the bar (logo, basket icon)
  const barText = solid ? "text-gray-900 dark:text-[#E8E2D0]" : "text-[#E8E2D0]";

  // The see-through blurred background of the light bar. It lives on its OWN
  // layer behind the bar (see below), not on the bar itself: a blur turns the
  // element into a separate layer, which would trap the menu button inside it,
  // and the menu card would then cover the button (the ✕ would disappear).
  const barBackground =
    "bg-white/70 backdrop-blur-md border-b border-black/5 dark:bg-[#14130f]/70 dark:border-white/10";

  // The three lines of the icon. All start in the middle of the button;
  // closed (☰): moved 7px up / stay / 7px down. Open (✕): back to the middle and rotated.
  // Only transform + opacity are animated, which is smooth on phones.
  // left-3 = 12px space on each side of the 24px lines inside the 48px button.
  const line = "absolute left-3 top-1/2 -mt-px h-0.5 w-6 bg-current transition duration-300 ease-out";

  return (
    <header className="fixed top-0 w-full z-3">
      {/* Invisible layer over the page while the menu is open:
          tapping anywhere outside the menu closes it. */}
      {isOpen && <div aria-hidden="true" onClick={close} className="fixed inset-0" />}

      {/* The bar: logo + menu button. py-5 = 20px above and below (bar ≈ 88px tall).
          If you change this, also change pt-28 in app/products/layout.tsx and the
          menu card's top/origin below. */}
      <div className={`relative flex justify-between items-center px-4 sm:px-8 py-5 transition-colors duration-300 ${barText}`}>
        {/* Blurred background layer (shown when `solid`; it fades in on the homepage).
            It comes FIRST, and the logo and button are `relative`, so the browser
            draws them on top of it (otherwise the logo would be blurred too). */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-300 ${barBackground} ${
            solid ? "opacity-100" : "opacity-0"
          }`}
        />

        <div className="nav-logo relative">
          <Link href="/" onClick={close}>
            <h1 className="text-3xl sm:text-4xl cursor-pointer ">
              Ani e&i
            </h1>
          </Link>
        </div>

        {/* z-10 keeps the button ON TOP of the menu card, so it stays in the
            same place and shows ✕ inside the card's corner.
            Round cream background (same colour as the menu card): it looks like
            a small piece of the card, so opening/closing blends in smoothly.
            mr-2 = 16px gap between the button and the card's right edge when open. */}
        <div className="relative flex items-center gap-1">
          {/* Basket icon with the number of products in the basket.
              The number is hidden when the basket is empty. */}
          <Link
            href="/basket"
            onClick={close}
            aria-label={`Inquiry basket, ${basketCount} ${basketCount === 1 ? "product" : "products"}`}
            className="relative flex h-12 w-12 items-center justify-center rounded-full hover:opacity-70 transition-opacity"
          >
            {/* Shopping bag outline, drawn in the text colour (currentColor) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {basketCount > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold ${badgeColours}`}
              >
                {basketCount}
              </span>
            )}
          </Link>
  
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen} // tells screen readers if the menu is open
            aria-controls="nav-menu"
            className={`relative z-10 h-12 w-12 mr-2 cursor-pointer rounded-full ${MENU_COLOURS}`}
          >
            <span className={`${line} ${isOpen ? "rotate-45" : "-translate-y-[7px]"}`} />
            <span className={`${line} ${isOpen ? "opacity-0" : "opacity-100"}`} />
            <span className={`${line} ${isOpen ? "-rotate-45" : "translate-y-[7px]"}`} />
          </button>
        </div>
      </div>

      {/* The menu card: fixed width, in the top-right corner, under the button.
          Same cream as the hero background, with dark text.
          It grows out of the button: it scales from the button's centre
          (origin = 40px from the card's right edge, 36px from its top) and fades in.
          top-2 = the button sits 12px below the card's top edge, 16px from its right edge.
          `inert` while closed = nothing in it can be tapped or reached with the Tab key. */}
      <nav
        id="nav-menu"
        aria-label="Main menu"
        inert={!isOpen}
        className={`absolute right-2 sm:right-6 top-2 w-56 origin-[calc(100%-40px)_36px] rounded-lg ${MENU_COLOURS} shadow-lg transition duration-300 ease-out ${
          isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-0 opacity-0"
        }`}
      >
        {/* Top row: "Menu" heading on the left, on the same line as the ✕ button
            (which sits on top of the card on the right). h-18 (72px) centres the
            heading at the same height as the button. */}
        <div className="flex h-18 items-center px-6">
          <h2 className="font-(family-name:--heading-font) text-2xl">Menu</h2>
        </div>

        <ul className="px-6 pt-1 pb-3 text-left">
          {NAVBAR.map((item) => (
            <li key={item.id}>
              {/* py-2 + text-lg ≈ 44px tall: easy to tap on phones */}
              <Link
                className="block py-2 text-lg hover:opacity-60 transition-opacity"
                href={item.href}
                onClick={close}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Light / dark mode switch, under the links */}
        <div className="mx-6 pt-2 pb-4">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
