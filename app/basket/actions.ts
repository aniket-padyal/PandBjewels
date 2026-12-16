"use server"; // Everything in this file runs ONLY on the server

// The Server Action behind the "Send inquiry" button.
// Anyone can send a request to it (even without our website), so it trusts
// NOTHING from the browser: every field is checked, every product is looked up
// again in the database, and every quantity is checked against the MOQ / lot rules.
// Spam protection (Step 11): a hidden honeypot field, and rate limits in the database.
import { sendInquiryEmails } from "@/lib/email/send-inquiry-emails";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isHoneypotFilled,
  parseRequestedItems,
  validateInquiryFields,
} from "@/lib/inquiry-validation";
import { getPublishedProductsByIds } from "@/lib/products";
import { isValidQuantity } from "@/lib/quantity";
import { getIpHash } from "@/lib/request-fingerprint";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import type { InquiryFormState } from "@/types/inquiry";

const TRY_AGAIN = "Sorry, we couldn't send your inquiry. Please try again in a minute.";

// Mention WhatsApp only when the WhatsApp button exists (number is set)
const RATE_LIMITED = `You've sent several inquiries in a short time. Please try again later${
  WHATSAPP_NUMBER ? ", or message us on WhatsApp" : ""
}.`;

export async function submitInquiry(
  _previous: InquiryFormState, // the last result (required by useActionState, not used here)
  formData: FormData,
): Promise<InquiryFormState> {
  // 0. Spam trap: the hidden field is filled → a bot. Pretend it worked
  // (so the bot doesn't learn anything), but save nothing and send no email.
  if (isHoneypotFilled(formData)) {
    console.warn("Inquiry: spam bot caught by the honeypot field, nothing saved");
    return { status: "sent", inquiryNumber: null };
  }

  // 1. The buyer's details
  const { values, errors, clean } = validateInquiryFields(formData);

  const fail = (
    formError: string | null,
    unavailableProductIds: number[] = [],
  ): InquiryFormState => ({
    status: "error",
    values,
    fieldErrors: errors,
    formError,
    unavailableProductIds,
  });

  if (!clean) {
    return fail("Please check the highlighted fields.");
  }

  // 2. The products in the basket
  const requested = parseRequestedItems(formData.get("items"));
  if (!requested) {
    return fail("Your basket is empty or couldn't be read. Please refresh the page and try again.");
  }

  // 3. Look every product up again: is it still published, is the quantity allowed?
  let products;
  try {
    products = await getPublishedProductsByIds(requested.map((item) => item.productId));
  } catch (error) {
    console.error("Inquiry: product lookup failed", error);
    return fail(TRY_AGAIN);
  }

  const unavailable = requested
    .filter((item) => !products.some((product) => product.id === item.productId))
    .map((item) => item.productId);
  if (unavailable.length > 0) {
    return fail(
      "Some products in your basket are no longer available. Remove them and send again.",
      unavailable,
    );
  }

  const items = requested.map((item) => {
    // Safe: step 3 made sure every product was found
    const product = products.find((p) => p.id === item.productId)!;
    return { item, product };
  });

  const badQuantity = items.some(
    ({ item, product }) => !isValidQuantity(item.quantity, product.moq, product.lot_size),
  );
  if (badQuantity) {
    // The basket corrects quantities by itself, so this only happens if the MOQ
    // changed since the product was added, or the data was tampered with.
    return fail(
      "Some quantities don't match the minimum order or lot size any more. Please refresh the page, check the quantities and send again.",
    );
  }

  // 4. Save the inquiry and its products together (one database function, see 003_inquiry_tables.sql)
  let inquiryNumber: number;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("create_inquiry", {
      p_name: clean.name,
      p_company: clean.company,
      p_country: clean.country,
      p_phone: clean.phone,
      p_email: clean.email,
      p_message: clean.message,
      // Scrambled code of the visitor's internet connection, for the rate limit (Step 11)
      p_ip_hash: await getIpHash(),
      // Name, code and prices come from the DATABASE, not from the browser
      p_items: items.map(({ item, product }) => ({
        product_id: product.id,
        product_name: product.name,
        product_code: product.product_code,
        quantity: item.quantity,
        price_min_paise: product.price_min_paise,
        price_max_paise: product.price_max_paise,
        contact_for_price: product.contact_for_price,
      })),
    });

    // Too many inquiries from this connection or for this email (see 004_spam_protection.sql)
    if (error?.message.startsWith("rate_limit")) {
      console.warn("Inquiry: rate limit hit,", error.message);
      return fail(RATE_LIMITED);
    }

    if (error) {
      // Log only the code and message: error.details can contain the buyer's
      // personal data (the row that failed), which must not end up in logs.
      console.error("Inquiry: saving failed", error.code, error.message);
      return fail(TRY_AGAIN);
    }

    inquiryNumber = Number(data);
  } catch (error) {
    // e.g. SUPABASE_SECRET_KEY is missing
    console.error("Inquiry: saving failed", error instanceof Error ? error.message : error);
    return fail(TRY_AGAIN);
  }

  // 5. Email the owner and the buyer (Step 9). This never fails the inquiry:
  // it's saved already, so the buyer sees "Thank you" even if email is down.
  await sendInquiryEmails({
    inquiryNumber,
    buyer: clean,
    items: items.map(({ item, product }) => ({
      name: product.name,
      code: product.product_code,
      quantity: item.quantity,
      priceMinPaise: product.price_min_paise,
      priceMaxPaise: product.price_max_paise,
      contactForPrice: product.contact_for_price,
    })),
  });

  return { status: "sent", inquiryNumber };
}
