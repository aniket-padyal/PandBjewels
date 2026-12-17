// WhatsApp "click to chat" links: https://wa.me/<number>?text=<message>
// They open the WhatsApp app on phones and WhatsApp Web / Desktop on laptops,
// with the message already typed in. No WhatsApp account setup or library needed.
import { SITE_URL } from "@/lib/site";
import type { Product } from "@/types/product";

// The business number, from NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local / Vercel:
// country code + number, digits only (e.g. 919876543210 for +91 98765 43210).
// Change it there, no code change needed. It's public on purpose: the link shows it anyway.
// null when it's missing or not a real number: then the WhatsApp button is simply hidden.
const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
export const WHATSAPP_NUMBER = digits.length >= 8 && digits.length <= 15 ? digits : null;

// The link for a message, or null when no number is set.
// encodeURIComponent makes spaces, line breaks, & etc. safe inside a link.
export function whatsappLink(message: string): string | null {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Admin panel (Step 14): a link to chat with a BUYER on WhatsApp.
// WhatsApp needs the number with its country code. Buyers type it in many ways:
//   "+44 7700 900123" → starts with + → use the digits as they are
//   "98765 43210" from India (10 digits, no code) → add India's code 91
//   anything else → we can't be sure of the country code → null (no button)
export function buyerWhatsAppLink(phone: string, country: string, message: string): string | null {
  const phoneDigits = phone.replace(/\D/g, "");
  let number: string | null = null;

  if (phone.trim().startsWith("+")) number = phoneDigits;
  else if (country === "India" && phoneDigits.length === 10) number = `91${phoneDigits}`;
  else if (country === "India" && phoneDigits.length === 12 && phoneDigits.startsWith("91")) number = phoneDigits;

  if (!number || number.length < 8 || number.length > 15) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// The pre-filled message for one product, e.g.
//   Hello, I'm interested in Necklace Design 01 (NK-101).
//   MOQ: 24 pcs · Lot of 12
//   https://yourdomain.com/products/necklace-design-01
//
//   Please share price and availability.
export function productWhatsAppMessage(
  product: Pick<Product, "name" | "product_code" | "slug" | "moq" | "lot_size">,
): string {
  const code = product.product_code ? ` (${product.product_code})` : "";

  return [
    `Hello, I'm interested in ${product.name}${code}.`,
    `MOQ: ${product.moq} pcs · Lot of ${product.lot_size}`,
    `${SITE_URL}/products/${product.slug}`,
    "",
    "Please share price and availability.",
  ].join("\n");
}
