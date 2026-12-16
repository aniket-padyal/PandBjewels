// /admin: start page of the admin panel. The sections come in the next steps.
import { requireAdmin } from "@/lib/auth/admin";

const SECTIONS = [
  { title: "Products", text: "Add, edit, hide products and upload photos.", step: 13 },
  { title: "Inquiries", text: "See and track buyer inquiries.", step: 14 },
  { title: "Stats", text: "Inquiries over time, top products, countries.", step: 15 },
];

export default async function AdminHomePage() {
  // Checked again here (not only in the layout), see the layout's comment
  await requireAdmin();

  return (
    <>
      <h1 className="text-3xl">Welcome</h1>
      <p className="mt-1 text-gray-600 dark:text-gray-400">You are logged in as an admin.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((section) => (
          <li
            key={section.title}
            className="rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16] p-5"
          >
            <h2 className="text-lg font-bold">{section.title}</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{section.text}</p>
            <p className="mt-3 text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Coming in step {section.step}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
