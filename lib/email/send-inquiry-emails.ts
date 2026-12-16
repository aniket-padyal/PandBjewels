// Sends both inquiry emails (owner + buyer) at the same time. SERVER ONLY.
//
// It NEVER throws: the inquiry is already saved when this runs, so the buyer
// must see "Thank you" even if Resend is down. Problems are only logged
// (without the buyer's name, email or phone).
import "server-only";
import { buildBuyerEmail, buildOwnerEmail, type InquiryEmailData } from "@/lib/email/inquiry-emails";
import { sendEmail } from "@/lib/email/send-email";

export async function sendInquiryEmails(data: InquiryEmailData): Promise<void> {
  const ownerAddress = process.env.INQUIRY_OWNER_EMAIL;
  if (!ownerAddress || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.error(
      `Inquiry #${data.inquiryNumber}: emails NOT sent. Set RESEND_API_KEY, EMAIL_FROM and INQUIRY_OWNER_EMAIL.`,
    );
    return;
  }

  const owner = buildOwnerEmail(data);
  const buyer = buildBuyerEmail(data);

  // allSettled: wait for both, even if one fails
  const [ownerResult, buyerResult] = await Promise.allSettled([
    sendEmail({
      to: ownerAddress,
      ...owner,
      replyTo: data.buyer.email, // owner presses Reply → answers the buyer
      idempotencyKey: `inquiry-${data.inquiryNumber}-owner`,
    }),
    sendEmail({
      to: data.buyer.email,
      ...buyer,
      replyTo: ownerAddress, // buyer presses Reply → reaches the owner
      idempotencyKey: `inquiry-${data.inquiryNumber}-buyer`,
    }),
  ]);

  const problem = (result: PromiseSettledResult<void>) =>
    result.status === "rejected"
      ? result.reason instanceof Error
        ? result.reason.message
        : String(result.reason)
      : null;

  const ownerProblem = problem(ownerResult);
  const buyerProblem = problem(buyerResult);
  if (ownerProblem) console.error(`Inquiry #${data.inquiryNumber}: owner email failed:`, ownerProblem);
  if (buyerProblem) console.error(`Inquiry #${data.inquiryNumber}: buyer email failed:`, buyerProblem);
}
