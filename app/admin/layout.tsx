// Frame for every /admin page (login included).
// No public navbar/footer: the admin panel is a separate, plain tool.
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin", // " | Ani e&i" is added by the main layout
  // Tell Google & co. not to list any admin page
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-svh bg-gray-50 dark:bg-[#14130f]">{children}</div>;
}
