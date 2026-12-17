"use client"; // Runs in the browser: "Saving…" and the "Saved" message

// The status dropdown + Save button on the inquiry details page.
import { useActionState, useState } from "react";
import { INQUIRY_STATUSES, STATUS_LABELS } from "@/lib/inquiry-status";
import type { InquiryStatus, InquiryUpdateState } from "@/types/inquiry";

type Props = {
  // updateInquiryStatus with the inquiry id already filled in (.bind on the page)
  action: (previous: InquiryUpdateState, formData: FormData) => Promise<InquiryUpdateState>;
  currentStatus: InquiryStatus;
};

const InquiryStatusForm = ({ action, currentStatus }: Props) => {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } satisfies InquiryUpdateState);
  // The dropdown keeps its own value, so it doesn't jump back after saving
  const [status, setStatus] = useState(currentStatus);
  // Hide "Saved" as soon as something new is chosen
  const [changedSinceSave, setChangedSinceSave] = useState(false);

  return (
    <form action={formAction} onSubmit={() => setChangedSinceSave(false)} className="flex flex-wrap items-center gap-3">
      <label htmlFor="inquiry-status" className="sr-only">
        Status
      </label>
      <select
        id="inquiry-status"
        name="status"
        value={status}
        onChange={(event) => {
          setStatus(event.target.value as InquiryStatus);
          setChangedSinceSave(true);
        }}
        disabled={pending}
        className="rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0] disabled:opacity-50"
      >
        {INQUIRY_STATUSES.map((value) => (
          <option key={value} value={value}>
            {STATUS_LABELS[value]}
          </option>
        ))}
      </select>

      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
      >
        {pending ? "Saving…" : "Save status"}
      </button>

      {/* aria-live: screen readers announce the result */}
      <span aria-live="polite" className="text-sm">
        {!pending && !changedSinceSave && state.status === "saved" && (
          <span className="text-green-700 dark:text-green-400">Saved ✓</span>
        )}
        {!pending && state.status === "error" && (
          <span className="text-red-700 dark:text-red-400">{state.message}</span>
        )}
      </span>
    </form>
  );
};

export default InquiryStatusForm;
