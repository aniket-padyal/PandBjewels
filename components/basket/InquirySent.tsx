// Shown on /basket after an inquiry was saved: thank you + the inquiry number.
import Link from "next/link";

type Props = {
  // null when the spam trap caught a bot: nothing was saved, so there's no
  // number, but it still sees "Thank you" so it doesn't learn it was caught
  inquiryNumber: number | null;
};

const InquirySent = ({ inquiryNumber }: Props) => (
  <div role="status" className="py-16 text-center">
    <p className="text-4xl">Thank you!</p>
    <p className="mt-4">
      {inquiryNumber === null ? (
        "Your inquiry has been sent."
      ) : (
        <>
          Your inquiry <span className="font-bold">#{inquiryNumber}</span> has been sent.
        </>
      )}
    </p>
    <p className="mt-1 text-gray-600 dark:text-gray-400">
      We&apos;ll get back to you by email or phone soon.
      {inquiryNumber !== null && " Please mention this number if you contact us."}
    </p>
    <Link
      href="/products"
      className="mt-8 inline-block rounded bg-gray-900 px-5 py-2 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9]"
    >
      Back to the catalogue
    </Link>
  </div>
);

export default InquirySent;
