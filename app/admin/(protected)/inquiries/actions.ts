"use server"; // Runs ONLY on the server

// Admin inquiry changes: status, owner notes, and deleting an inquiry.
// What the buyer sent can't be changed.
// Two locks on every change:
//   1. requireAdmin() here (not logged in / not admin → sent away)
//   2. the database rules (008 and 010 in supabase/sql) only let admins
//      change these two columns, or delete
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { isInquiryStatus, OWNER_NOTES_MAX } from "@/lib/inquiry-status";
import { createClient } from "@/lib/supabase/server";
import type { InquiryStatus, InquiryUpdateState } from "@/types/inquiry";

const TRY_AGAIN = "Sorry, saving didn't work. Please try again.";

function isValidId(id: number) {
  return Number.isInteger(id) && id > 0;
}

// Saves the change and tells the form what happened
async function saveInquiry(
  inquiryId: number,
  change: { status: InquiryStatus } | { owner_notes: string | null },
): Promise<InquiryUpdateState> {
  const supabase = await createClient();

  // .select("id") tells us if a row was really changed: if the rules refuse,
  // Supabase changes nothing WITHOUT an error, so an empty result = not saved.
  const { data, error } = await supabase
    .from("inquiries")
    .update(change)
    .eq("id", inquiryId)
    .select("id");

  if (error) {
    console.error("Admin inquiry save failed", error.code, error.message);
    return { status: "error", message: TRY_AGAIN };
  }
  if (!data || data.length === 0) {
    return { status: "error", message: "This inquiry doesn't exist." };
  }

  // The list (tabs and counts) and the details page show the change
  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  return { status: "saved" };
}

// ---------- Status ----------

// `inquiryId` is filled in by the page with .bind(), the rest comes from the form
export async function updateInquiryStatus(
  inquiryId: number,
  _previous: InquiryUpdateState,
  formData: FormData,
): Promise<InquiryUpdateState> {
  await requireAdmin();
  if (!isValidId(inquiryId)) return { status: "error", message: TRY_AGAIN };

  const status = formData.get("status");
  if (!isInquiryStatus(status)) {
    return { status: "error", message: "Please choose a status from the list." };
  }

  return saveInquiry(inquiryId, { status });
}

// ---------- Owner notes ----------

export async function updateInquiryNotes(
  inquiryId: number,
  _previous: InquiryUpdateState,
  formData: FormData,
): Promise<InquiryUpdateState> {
  await requireAdmin();
  if (!isValidId(inquiryId)) return { status: "error", message: TRY_AGAIN };

  const raw = formData.get("owner_notes");
  if (typeof raw !== "string") return { status: "error", message: TRY_AGAIN };

  // Browsers send a line break in a text box as 2 characters (\r\n):
  // count it as 1, like the database does with \n.
  const notes = raw.replace(/\r\n?/g, "\n").trim();
  if (notes.length > OWNER_NOTES_MAX) {
    return {
      status: "error",
      message: `Notes can be at most ${OWNER_NOTES_MAX.toLocaleString("en-IN")} characters (now ${notes.length.toLocaleString("en-IN")}).`,
    };
  }

  // Empty box = no notes
  return saveInquiry(inquiryId, { owner_notes: notes === "" ? null : notes });
}

// ---------- Delete ----------

// Deletes the inquiry for good (its products go with it: on delete cascade),
// then goes back to the list. The button asks "are you sure?" first.
export async function deleteInquiry(inquiryId: number) {
  await requireAdmin();
  if (!isValidId(inquiryId)) return;

  const supabase = await createClient();

  // .select("id"): an empty result = nothing was deleted (already gone,
  // or the database rules refused)
  const { data, error } = await supabase
    .from("inquiries")
    .delete()
    .eq("id", inquiryId)
    .select("id");

  if (error) {
    console.error("Admin inquiry delete failed", error.code, error.message);
    throw new Error("Could not delete the inquiry");
  }

  // The list, its counts and the stats all change
  revalidatePath("/admin", "layout");

  // ?deleted=<number> shows "Inquiry #<number> was deleted." on the list
  redirect(data && data.length > 0 ? `/admin/inquiries?deleted=${inquiryId}` : "/admin/inquiries");
}
