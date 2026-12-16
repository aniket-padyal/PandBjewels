// /admin/no-access: logged in, but this account is not in admin_users
// (e.g. it was removed from the admin list after logging in).
import { redirect } from "next/navigation";
import { logOut } from "@/app/admin/actions";
import { checkAdmin } from "@/lib/auth/admin";

export default async function NoAccessPage() {
  const check = await checkAdmin();
  if (check.status === "admin") redirect("/admin");
  if (check.status === "not-logged-in") redirect("/admin/login");

  return (
    <main className="flex min-h-svh items-center justify-center px-4 text-center">
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold">No access</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          This account ({check.email}) doesn&apos;t have admin access.
        </p>
        <form action={logOut} className="mt-6">
          <button
            type="submit"
            className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
          >
            Log out
          </button>
        </form>
      </div>
    </main>
  );
}
