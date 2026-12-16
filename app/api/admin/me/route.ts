// GET /api/admin/me: "who am I?" for the admin panel.
// Also the proof that admin API routes are protected:
//   nobody logged in → 401, logged in but not an admin → 403, admin → their email.
// Every future admin API route must start with the same checkAdmin() check.
import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/auth/admin";

// Never cache: the answer depends on who is asking
const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
  try {
    const check = await checkAdmin();

    if (check.status === "not-logged-in") {
      return NextResponse.json({ error: "Not logged in" }, { status: 401, headers: NO_STORE });
    }
    if (check.status === "not-admin") {
      return NextResponse.json({ error: "No admin access" }, { status: 403, headers: NO_STORE });
    }
    return NextResponse.json({ email: check.email }, { headers: NO_STORE });
  } catch (error) {
    console.error("Admin check failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not check access" }, { status: 500, headers: NO_STORE });
  }
}
