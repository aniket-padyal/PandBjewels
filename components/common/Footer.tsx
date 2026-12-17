// Site footer: business name, links to the catalogue and every trust page
// (About, How to order, Sample policy, Contact, Privacy, Terms), and the ©.
// <Link> renders a normal <a> tag, but moves between pages without a full reload
import Link from "next/link";
import { BUSINESS } from "@/lib/business-info";

const LINK_GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Buy",
    links: [
      { label: "Catalogue", href: "/products" },
      { label: "How to order", href: "/how-to-order" },
      { label: "Sample policy", href: "/sample-policy" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

const Footer = () => {
  return (
    // Dark mode: a bit darker than the page + a thin top line, so it still stands apart
    <footer className="bg-gray-900 text-gray-300 mt-16 dark:bg-[#0c0b09] dark:border-t dark:border-white/10">
      {/* Phones: name on top, link groups in 2 columns. Larger screens: one row. */}
      <div className="container mx-auto grid grid-cols-2 gap-8 px-6 py-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="text-2xl font-semibold text-white">
            {BUSINESS.name}
          </Link>
          <p className="mt-2 text-sm text-gray-400">
            Wholesale imitation jewellery
            <br />
            {BUSINESS.city}, {BUSINESS.country}
          </p>
        </div>

        {LINK_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white">{group.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* text-gray-400: light enough to read on the dark footer (contrast check) */}
      <div className="border-t border-gray-700 py-4 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} {BUSINESS.legalName}. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
