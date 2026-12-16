"use client"; // Runs in the browser: it remembers whether the menu is open

// Top bar: logo on the left, menu button on the right.
// Tapping the button turns ☰ into ✕ (animated, the button doesn't move),
// and a cream menu card grows out of the button. Closing shrinks it back in.
// <Link> renders a normal <a> tag, but moves between pages without a full reload.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NAVBAR } from "@/lib/constants";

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

  const barStyle = light
    ? "bg-white/70 backdrop-blur-md border-b border-black/5 text-gray-900"
    : "text-[#E8E2D0]";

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
      <div className={`relative flex justify-between items-center px-4 sm:px-8 py-5 ${barStyle}`}>
        <div className="nav-logo">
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
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen} // tells screen readers if the menu is open
          aria-controls="nav-menu"
          className="relative z-10 h-12 w-12 mr-2 cursor-pointer rounded-full bg-[#E8E2D0] text-gray-900"
        >
          <span className={`${line} ${isOpen ? "rotate-45" : "-translate-y-[7px]"}`} />
          <span className={`${line} ${isOpen ? "opacity-0" : "opacity-100"}`} />
          <span className={`${line} ${isOpen ? "-rotate-45" : "translate-y-[7px]"}`} />
        </button>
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
        className={`absolute right-2 sm:right-6 top-2 w-56 origin-[calc(100%-40px)_36px] rounded-lg bg-[#E8E2D0] text-gray-900 shadow-lg transition duration-300 ease-out ${
          isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-0 opacity-0"
        }`}
      >
        {/* Top row: "Menu" heading on the left, on the same line as the ✕ button
            (which sits on top of the card on the right). h-18 (72px) centres the
            heading at the same height as the button. */}
        <div className="flex h-18 items-center px-6">
          <h2 className="font-(family-name:--heading-font) text-2xl">Menu</h2>
        </div>

        <ul className="px-6 pt-1 pb-5 text-left">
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
      </nav>
    </header>
  );
};

export default Navbar;
