"use client"; // Runs in the browser: asks "are you sure?" first

// "Delete inquiry" at the bottom of an inquiry's page. Deleting can't be
// undone, so it asks first and suggests the "Lost" status instead.
import { deleteInquiry } from "@/app/admin/(protected)/inquiries/actions";

type Props = {
  inquiryId: number;
  buyerName: string;
};

const DeleteInquiryButton = ({ inquiryId, buyerName }: Props) => (
  <form
    action={deleteInquiry.bind(null, inquiryId)}
    onSubmit={(event) => {
      const sure = window.confirm(
        `Delete inquiry #${inquiryId} from ${buyerName} for good?\n\nThe buyer's details, message, products and your notes are removed, and this can't be undone. To close a lead, set the status to "Lost" instead.`,
      );
      if (!sure) event.preventDefault();
    }}
  >
    <button
      type="submit"
      className="cursor-pointer rounded border border-red-700 px-4 py-2 text-sm text-red-700 hover:bg-red-700 hover:text-white dark:border-red-400 dark:text-red-400 dark:hover:bg-red-400 dark:hover:text-gray-900"
    >
      Delete inquiry
    </button>
  </form>
);

export default DeleteInquiryButton;
