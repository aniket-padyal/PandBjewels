// /admin: start page of the admin panel. A card per section;
// sections that aren't built yet show which step they come in.
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";

type Section = {
  title: string;
  text: string;
  href: string | null; // null = not built yet
  step: number;
};

const SECTIONS: Section[] = [
  { title: "Products", text: "Add, edit, hide and delete products.", href: "/admin/products", step: 13 },
  { title: "Inquiries", text: "See and track buyer inquiries.", href: "/admin/inquiries", step: 14 },
  { title: "Stats", text: "Inquiries over time, top products, countries.", href: "/admin/stats", step: 15 },
];

const CARD = "block h-full rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5";

export default async function AdminHomePage() {
  // Checked again here (not only in the layout), see the layout's comment
  await requireAdmin();

  return (
    <>
      <h1 className="text-3xl">Welcome</h1>
      <p className="mt-1 text-gray-600 dark:text-gray-400">You are logged in as an admin.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((section) => (
          <li key={section.title}>
            {section.href ? (
              <Link href={section.href} className={`${CARD} hover:border-gray-900 dark:hover:border-[#E8E2D0]`}>
                <h2 className="text-lg font-bold">{section.title} →</h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{section.text}</p>
              </Link>
            ) : (
              <div className={CARD}>
                <h2 className="text-lg font-bold">{section.title}</h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{section.text}</p>
                <p className="mt-3 text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
                  Coming in step {section.step}
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
