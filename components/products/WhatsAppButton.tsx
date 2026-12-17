// Green "Ask on WhatsApp" button: opens a chat with the business,
// with a message already typed in (about a product, or any message).
// Shows nothing when no WhatsApp number is set (NEXT_PUBLIC_WHATSAPP_NUMBER).
import { productWhatsAppMessage, whatsappLink } from "@/lib/whatsapp";
import type { Product } from "@/types/product";

// Either a product (product page: the message names it) or a ready message
// (e.g. the Contact page)
type Props =
  | { product: Pick<Product, "name" | "product_code" | "slug" | "moq" | "lot_size">; message?: never }
  | { message: string; product?: never };

const WhatsAppButton = ({ product, message }: Props) => {
  const href = whatsappLink(product ? productWhatsAppMessage(product) : message);
  if (!href) return null;

  return (
    <a
      href={href}
      // New tab on laptops (WhatsApp Web); on phones the WhatsApp app opens.
      // noopener noreferrer: the new tab can't control or see our page.
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded bg-[#25D366] px-6 py-3 font-medium text-gray-900 hover:bg-[#1ebe5b] transition-colors"
    >
      {/* WhatsApp logo */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35ZM12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.2-4.24 9.44-9.44 9.44Zm8.03-17.47A11.28 11.28 0 0 0 12.05.7C5.79.7.7 5.79.7 12.04c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.32 11.32 0 0 0 5.42 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02Z" />
      </svg>
      Ask on WhatsApp
    </a>
  );
};

export default WhatsAppButton;
