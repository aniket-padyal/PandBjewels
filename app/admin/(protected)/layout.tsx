// Frame for the admin pages that need a login: a header with the admin's email
// and Log out. "(protected)" is a route group: the folder name in brackets is
// NOT part of the address (app/admin/(protected)/page.tsx is just /admin).
//
// The check here only decides what the header shows. Each page and Server
// Action ALSO calls requireAdmin() itself: a layout isn't re-checked on every
// page change, so it must never be the only lock.
import Link from "next/link";
import { logOut } from "@/app/admin/actions";
import ThemeToggle from "@/components/common/ThemeToggle";
import { requireAdmin } from "@/lib/auth/admin";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();

  return (
    <>
      <header className="border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#1c1a16]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/admin" className="font-(family-name:--heading-font) text-2xl">
            Ani e&i <span className="font-(family-name:--body-font) text-sm text-gray-500 dark:text-gray-400">Admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-gray-600 dark:text-gray-400 sm:inline">{admin.email}</span>
            <ThemeToggle />
            <form action={logOut}>
              <button
                type="submit"
                className="cursor-pointer underline hover:text-gray-600 dark:hover:text-gray-300"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8">{children}</main>
    </>
  );
}
