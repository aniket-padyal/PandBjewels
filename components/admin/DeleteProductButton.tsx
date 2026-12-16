"use client"; // Runs in the browser: asks "are you sure?" first

// "Delete product" on the edit page. Deleting can't be undone, so it asks
// first and suggests hiding instead.
import { deleteProduct } from "@/app/admin/(protected)/products/actions";

type Props = {
  productId: number;
  productName: string;
};

const DeleteProductButton = ({ productId, productName }: Props) => (
  <form
    action={deleteProduct.bind(null, productId)}
    onSubmit={(event) => {
      const sure = window.confirm(
        `Delete "${productName}" for good?\n\nThis can't be undone. To take it off the website for now, untick "Published" instead.`,
      );
      if (!sure) event.preventDefault();
    }}
  >
    <button
      type="submit"
      className="cursor-pointer rounded border border-red-700 px-4 py-2 text-sm text-red-700 hover:bg-red-700 hover:text-white dark:border-red-400 dark:text-red-400 dark:hover:bg-red-400 dark:hover:text-gray-900"
    >
      Delete product
    </button>
  </form>
);

export default DeleteProductButton;
