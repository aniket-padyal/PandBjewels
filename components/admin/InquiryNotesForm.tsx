"use client"; // Runs in the browser: character count, "Saving…" and "Saved"

// The private owner notes box + Save button on the inquiry details page.
import { useActionState, useState } from "react";
import { OWNER_NOTES_MAX } from "@/lib/inquiry-status";
import type { InquiryUpdateState } from "@/types/inquiry";

type Props = {
  // updateInquiryNotes with the inquiry id already filled in (.bind on the page)
  action: (previous: InquiryUpdateState, formData: FormData) => Promise<InquiryUpdateState>;
  currentNotes: string | null;
};

const InquiryNotesForm = ({ action, currentNotes }: Props) => {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } satisfies InquiryUpdateState);
  // The box keeps its own text, so nothing is lost or reset after saving
  const [notes, setNotes] = useState(currentNotes ?? "");
  const [changedSinceSave, setChangedSinceSave] = useState(false);

  return (
    <form action={formAction} onSubmit={() => setChangedSinceSave(false)}>
      <label htmlFor="inquiry-notes" className="sr-only">
        Owner notes
      </label>
      <textarea
        id="inquiry-notes"
        name="owner_notes"
        rows={6}
        maxLength={OWNER_NOTES_MAX}
        value={notes}
        onChange={(event) => {
          setNotes(event.target.value);
          setChangedSinceSave(true);
        }}
        placeholder="e.g. Called on 12 Dec, sent 3 samples by courier, follow up on Friday."
        aria-invalid={state.status === "error" ? true : undefined}
        aria-describedby={state.status === "error" ? "inquiry-notes-error" : undefined}
        className="block w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0] aria-invalid:border-red-700 dark:aria-invalid:border-red-400"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
        >
          {pending ? "Saving…" : "Save notes"}
        </button>

        <span aria-live="polite" className="text-sm">
          {!pending && !changedSinceSave && state.status === "saved" && (
            <span className="text-green-700 dark:text-green-400">Saved ✓</span>
          )}
          {!pending && state.status === "error" && (
            <span id="inquiry-notes-error" className="text-red-700 dark:text-red-400">
              {state.message}
            </span>
          )}
          {changedSinceSave && !pending && state.status !== "error" && (
            <span className="text-gray-500 dark:text-gray-400">Not saved yet</span>
          )}
        </span>

        <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">
          {notes.length.toLocaleString("en-IN")} / {OWNER_NOTES_MAX.toLocaleString("en-IN")}
        </span>
      </div>
    </form>
  );
};

export default InquiryNotesForm;
