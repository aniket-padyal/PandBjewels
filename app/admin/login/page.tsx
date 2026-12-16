// /admin/login: the admin login page. There is NO sign-up page:
// admin accounts are created in the Supabase dashboard.
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { checkAdmin } from "@/lib/auth/admin";

export default async function AdminLoginPage() {
  // Already logged in as admin? Go straight to the admin panel.
  const check = await checkAdmin();
  if (check.status === "admin") redirect("/admin");

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="text-center font-(family-name:--heading-font) text-3xl">Ani e&i</p>
        <h1 className="mt-2 text-center text-xl font-bold">Admin login</h1>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
