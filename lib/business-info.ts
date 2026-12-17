// ALL the business facts the trust pages show (About, How to order, Sample
// policy, Contact, Privacy, Terms, footer), in one place.
// To change a fact, change it HERE: every page updates.
//
// ⚠ These are DEFAULTS until the owner confirms them. While
// BUSINESS_INFO_IS_DRAFT is true, every trust page shows a yellow
// "draft" notice, so unconfirmed details can't go live by accident.
// Fill in the real details, then set it to false.
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

export const BUSINESS_INFO_IS_DRAFT = true;

export const BUSINESS = {
  // Shown on every page. legalName is used in the Terms and Privacy pages.
  name: "Ani e&i",
  legalName: "Ani e&i", // e.g. "Ani e&i Jewels" or the owner's proprietorship name
  gstNumber: null as string | null, // e.g. "27ABCDE1234F1Z5"; null = not shown

  // Where the business (shop / office / godown) is
  city: "Mumbai",
  state: "Maharashtra",
  country: "India",
  address: null as string | null, // full street address; null = only city is shown
  workingHours: "Monday to Saturday, 10 am – 7 pm (IST)",

  // About page
  since: 2025, // year the business started
  specialities: ["Necklace sets", "Kanthi mala", "Bangles", "Earrings"],
  designCount: "500+", // roughly how many designs are in stock or can be ordered
  buyerCount: "200+" as string | null, // roughly how many shops/resellers buy from us; null = not shown

  // Last time the Privacy and Terms text changed ("YYYY-MM-DD")
  policiesUpdated: "2026-12-17",
};

// Real photos of the business for the About page: the shop or office,
// the stock on shelves, orders being checked and packed, the team.
// They show buyers that a real business is behind the website.
// Put the files in public/about/ and list them here, e.g.
//   { src: "/about/shop-1.jpg", alt: "Necklace sets on display in our shop" },
// The alt text describes the photo for screen readers and Google.
// Empty list = the photo section is hidden.
export const BUSINESS_PHOTOS: { src: string; alt: string }[] = [];

// Contact details. The email comes from .env.local (NEXT_PUBLIC_CONTACT_EMAIL)
// like the WhatsApp number, so a test email is never saved in the code.
const contactEmail = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
export const CONTACT_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactEmail) ? contactEmail : null;

// "+91 98765 43210" for Indian numbers, otherwise "+<digits>"; null = no number set
export const CONTACT_PHONE_TEXT = WHATSAPP_NUMBER
  ? WHATSAPP_NUMBER.startsWith("91") && WHATSAPP_NUMBER.length === 12
    ? `+91 ${WHATSAPP_NUMBER.slice(2, 7)} ${WHATSAPP_NUMBER.slice(7)}`
    : `+${WHATSAPP_NUMBER}`
  : null;

// How to order page
export const ORDERING = {
  advancePercent: 50, // % paid to confirm the order; the rest before dispatch
  paymentMethods: ["Bank transfer (NEFT / RTGS / IMPS)", "UPI"],
  // How long until the order is ready to send: in-stock designs are quick,
  // designs we arrange from our suppliers take longer
  readyTime: "2–5 working days for designs in stock; 7–15 working days for designs we arrange from our suppliers",
  dispatch: "By courier or transport of your choice. Shipping costs are paid by the buyer.",
  shipsAbroad: false, // true once export orders are accepted
};

// Sample policy page
export const SAMPLES = {
  paid: true, // false = samples are free
  adjustedAgainstOrder: true, // the sample cost is deducted from the first bulk order
  maxDesigns: 5, // designs per sample request
  courierPaidBy: "buyer" as "buyer" | "us",
  dispatchTime: "2–4 working days after payment",
};

// Damaged or wrong pieces (Terms + How to order)
export const RETURNS = {
  reportWithinHours: 48,
  unboxingVideoNeeded: true,
};
