// Checks for the inquiry form. Used on the SERVER (app/basket/actions.ts):
// anything coming from the browser can be faked, so this is the real check.
// (The form's `required` / `maxLength` hints in the browser are only for convenience.)
import { COUNTRIES } from "@/lib/countries";
import { MAX_QUANTITY } from "@/lib/quantity";
import type { InquiryField, InquiryFormValues } from "@/types/inquiry";

export const LIMITS = {
  nameMin: 2,
  nameMax: 100,
  companyMax: 150,
  phoneMax: 30,
  emailMax: 254,
  messageMax: 2000,
  maxProducts: 50,
} as const;

// The cleaned answers, ready to save. Optional fields are null when left empty.
export type CleanInquiryFields = {
  name: string;
  company: string | null;
  country: string;
  phone: string;
  email: string;
  message: string | null;
};

// One product the buyer asks for (only the id and quantity are trusted from
// the browser: name, prices etc. are looked up again in the database)
export type RequestedItem = {
  productId: number;
  quantity: number;
};

// A text field from the form, with spaces trimmed from both ends.
// formData.get() can also return a file or nothing; both count as "".
function text(formData: FormData, field: InquiryField): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

// For one-line fields (name, company, phone, email): line breaks, tabs and
// repeated spaces become ONE space. A normal input can't contain a line break,
// so this only matters for faked requests (e.g. a name that pretends to be an
// extra line in the owner's email).
function oneLineText(formData: FormData, field: InquiryField): string {
  return text(formData, field).replace(/\s+/g, " ");
}

// Simple, safe email check: something@something.something, no spaces
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone: digits, spaces, dashes, brackets, and an optional + at the start
const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;

export function validateInquiryFields(formData: FormData): {
  values: InquiryFormValues; // what was typed (sent back so the form stays filled in)
  errors: Partial<Record<InquiryField, string>>;
  clean: CleanInquiryFields | null; // null when there are errors
} {
  const values: InquiryFormValues = {
    name: oneLineText(formData, "name"),
    company: oneLineText(formData, "company"),
    country: text(formData, "country"),
    phone: oneLineText(formData, "phone"),
    email: text(formData, "email").toLowerCase(), // spaces make it invalid anyway
    message: text(formData, "message"),
  };
  const errors: Partial<Record<InquiryField, string>> = {};

  if (values.name.length < LIMITS.nameMin) {
    errors.name = "Please enter your name.";
  } else if (values.name.length > LIMITS.nameMax) {
    errors.name = `Name can be at most ${LIMITS.nameMax} characters.`;
  }

  if (values.company.length > LIMITS.companyMax) {
    errors.company = `Company name can be at most ${LIMITS.companyMax} characters.`;
  }

  if (!COUNTRIES.includes(values.country)) {
    errors.country = "Please choose your country.";
  }

  const digits = values.phone.replace(/\D/g, "").length;
  if (!values.phone) {
    errors.phone = "Please enter your phone number.";
  } else if (
    values.phone.length > LIMITS.phoneMax ||
    !PHONE_PATTERN.test(values.phone) ||
    digits < 7 ||
    digits > 15
  ) {
    errors.phone = "Please enter a valid phone number, with country code (e.g. +91 98765 43210).";
  }

  if (!values.email) {
    errors.email = "Please enter your email.";
  } else if (values.email.length > LIMITS.emailMax || !EMAIL_PATTERN.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.message.length > LIMITS.messageMax) {
    errors.message = `Message can be at most ${LIMITS.messageMax} characters (now ${values.message.length}).`;
  }

  const hasErrors = Object.keys(errors).length > 0;

  return {
    values,
    errors,
    clean: hasErrors
      ? null
      : {
          name: values.name,
          company: values.company || null,
          country: values.country,
          phone: values.phone,
          email: values.email,
          message: values.message || null,
        },
  };
}

// ---------- Honeypot (spam trap, Step 11) ----------

// The form has a hidden field with this name. People never see it, but simple
// bots fill in every field they find. An odd name, so browsers and password
// managers don't auto-fill it for real buyers.
export const HONEYPOT_FIELD = "hp_check";

// True when the hidden field has anything in it → almost surely a bot
export function isHoneypotFilled(formData: FormData): boolean {
  const value = formData.get(HONEYPOT_FIELD);
  if (value === null) return false;
  return typeof value !== "string" || value.trim() !== "";
}

// The basket, sent by the form as JSON text: [{"productId": 3, "quantity": 36}, ...]
// Returns null if it's missing, empty, too big, or not in the right shape.
export function parseRequestedItems(raw: FormDataEntryValue | null): RequestedItem[] | null {
  // 10,000 characters is far more than 50 products need
  if (typeof raw !== "string" || raw.length > 10_000) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data.length === 0 || data.length > LIMITS.maxProducts) return null;

  const items: RequestedItem[] = [];
  for (const entry of data) {
    if (typeof entry !== "object" || entry === null) return null;
    const { productId, quantity } = entry as Record<string, unknown>;

    if (
      typeof productId !== "number" ||
      !Number.isInteger(productId) ||
      productId <= 0 ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > MAX_QUANTITY ||
      items.some((item) => item.productId === productId) // same product twice
    ) {
      return null;
    }
    items.push({ productId, quantity });
  }
  return items;
}
