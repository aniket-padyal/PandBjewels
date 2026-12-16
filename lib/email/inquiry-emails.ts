// The two emails sent after an inquiry is saved:
// 1. to the OWNER: "New inquiry #12": all details; Reply goes to the buyer
// 2. to the BUYER: "We received your inquiry #12"; Reply goes to the owner
//
// Each email has an HTML version (simple, inline styles: email apps ignore
// most CSS) and a plain-text version. Everything the buyer typed is passed
// through escapeHtml() before it goes into the HTML.
import { escapeHtml } from "@/lib/email/escape-html";
import { formatPriceRange } from "@/lib/format";
import type { CleanInquiryFields } from "@/lib/inquiry-validation";

const SHOP_NAME = "Ani e&i";

export type InquiryEmailItem = {
  name: string;
  code: string | null;
  quantity: number;
  priceMinPaise: number | null;
  priceMaxPaise: number | null;
  contactForPrice: boolean;
};

export type InquiryEmailData = {
  inquiryNumber: number;
  buyer: CleanInquiryFields;
  items: InquiryEmailItem[];
};

type BuiltEmail = { subject: string; html: string; text: string };

// Subject lines must be one line: turn any line breaks/tabs into spaces
const oneLine = (text: string) => text.replace(/[\r\n\t]+/g, " ").trim();

const pieces = (quantity: number) => `${quantity.toLocaleString("en-IN")} pcs`;

const priceText = (item: InquiryEmailItem) =>
  formatPriceRange(item.priceMinPaise, item.priceMaxPaise, item.contactForPrice);

const totalPieces = (items: InquiryEmailItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

// Same frame for both emails: shop name on top, content in a white card
function layout(title: string, body: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px 12px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;padding:24px;">
      <p style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;">${escapeHtml(SHOP_NAME)}</p>
      <h1 style="margin:0 0 16px;font-size:20px;">${title}</h1>
      ${body}
    </div>
  </body>
</html>`;
}

// The products as a table: name (+ code), quantity, and optionally the price range
function productsTable(items: InquiryEmailItem[], showPrices: boolean): string {
  const cell = "padding:8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top;";
  const rows = items
    .map(
      (item) => `<tr>
        <td style="${cell}">${escapeHtml(item.name)}${
          item.code ? `<br><span style="color:#6b7280;font-size:13px;">${escapeHtml(item.code)}</span>` : ""
        }</td>
        <td style="${cell}white-space:nowrap;">${pieces(item.quantity)}</td>
        ${showPrices ? `<td style="${cell}">${escapeHtml(priceText(item))}</td>` : ""}
      </tr>`,
    )
    .join("");

  return `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:8px 0 16px;">
    <tr>
      <th style="${cell}">Product</th>
      <th style="${cell}">Quantity</th>
      ${showPrices ? `<th style="${cell}">Price / piece</th>` : ""}
    </tr>
    ${rows}
  </table>
  <p style="margin:0 0 16px;font-size:14px;"><strong>Total: ${pieces(totalPieces(items))}</strong> (${items.length} ${
    items.length === 1 ? "product" : "products"
  })</p>`;
}

// The buyer's message, keeping their line breaks
const messageHtml = (message: string) =>
  `<p style="margin:0 0 16px;padding:12px;background:#f9fafb;border-radius:6px;white-space:pre-line;">${escapeHtml(message)}</p>`;

// ---------- 1. To the owner ----------

export function buildOwnerEmail({ inquiryNumber, buyer, items }: InquiryEmailData): BuiltEmail {
  const from = buyer.company ? `${buyer.name} (${buyer.company})` : buyer.name;
  // WhatsApp link: wa.me needs only the digits, with the country code
  const whatsappDigits = buyer.phone.replace(/\D/g, "");

  const detailRows: [string, string][] = [
    ["Name", escapeHtml(buyer.name)],
    ["Company", buyer.company ? escapeHtml(buyer.company) : "—"],
    ["Country", escapeHtml(buyer.country)],
    [
      "Phone",
      `${escapeHtml(buyer.phone)} · <a href="https://wa.me/${whatsappDigits}" style="color:#15803d;">WhatsApp</a>`,
    ],
    ["Email", `<a href="mailto:${escapeHtml(buyer.email)}">${escapeHtml(buyer.email)}</a>`],
  ];

  const html = layout(
    `New inquiry #${inquiryNumber}`,
    `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 16px;">
      ${detailRows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:4px 8px 4px 0;color:#6b7280;width:90px;vertical-align:top;">${label}</td><td style="padding:4px 0;">${value}</td></tr>`,
        )
        .join("")}
    </table>
    <h2 style="margin:16px 0 0;font-size:16px;">Products</h2>
    ${productsTable(items, true)}
    ${buyer.message ? `<h2 style="margin:16px 0 8px;font-size:16px;">Message</h2>${messageHtml(buyer.message)}` : ""}
    <p style="margin:16px 0 0;font-size:13px;color:#6b7280;">Press Reply to answer the buyer by email.</p>`,
  );

  const text = [
    `New inquiry #${inquiryNumber}`,
    "",
    `Name:    ${buyer.name}`,
    `Company: ${buyer.company ?? "-"}`,
    `Country: ${buyer.country}`,
    `Phone:   ${buyer.phone} (WhatsApp: https://wa.me/${whatsappDigits})`,
    `Email:   ${buyer.email}`,
    "",
    "Products:",
    ...items.map(
      (item) =>
        `- ${item.name}${item.code ? ` [${item.code}]` : ""}: ${pieces(item.quantity)}, ${priceText(item)}`,
    ),
    `Total: ${pieces(totalPieces(items))}`,
    ...(buyer.message ? ["", "Message:", buyer.message] : []),
    "",
    "Press Reply to answer the buyer by email.",
  ].join("\n");

  return {
    subject: oneLine(`New inquiry #${inquiryNumber} from ${from}, ${buyer.country}`),
    html,
    text,
  };
}

// ---------- 2. To the buyer ----------

export function buildBuyerEmail({ inquiryNumber, buyer, items }: InquiryEmailData): BuiltEmail {
  const html = layout(
    `We received your inquiry #${inquiryNumber}`,
    `<p style="margin:0 0 16px;">Hello ${escapeHtml(buyer.name)},</p>
    <p style="margin:0 0 16px;">Thank you for your inquiry. We will get back to you soon with prices and availability for these products:</p>
    ${productsTable(items, false)}
    ${buyer.message ? `<p style="margin:0 0 8px;">Your message:</p>${messageHtml(buyer.message)}` : ""}
    <p style="margin:0 0 16px;">If you have questions in the meantime, just reply to this email and mention your inquiry number <strong>#${inquiryNumber}</strong>.</p>
    <p style="margin:0;">Kind regards,<br>${escapeHtml(SHOP_NAME)}</p>`,
  );

  const text = [
    `Hello ${buyer.name},`,
    "",
    `Thank you for your inquiry #${inquiryNumber}. We will get back to you soon with prices and availability for these products:`,
    "",
    ...items.map((item) => `- ${item.name}: ${pieces(item.quantity)}`),
    `Total: ${pieces(totalPieces(items))}`,
    ...(buyer.message ? ["", "Your message:", buyer.message] : []),
    "",
    `If you have questions in the meantime, just reply to this email and mention your inquiry number #${inquiryNumber}.`,
    "",
    "Kind regards,",
    SHOP_NAME,
  ].join("\n");

  return { subject: `We received your inquiry #${inquiryNumber} | ${SHOP_NAME}`, html, text };
}
