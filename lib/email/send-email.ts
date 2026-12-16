// Sends ONE email through Resend (resend.com). SERVER ONLY: it uses the secret
// RESEND_API_KEY. No library needed: Resend is a web address we send a request to.
// Docs: https://resend.com/docs/api-reference/emails/send-email
import "server-only";

export type Email = {
  to: string;
  subject: string;
  html: string; // the nice version
  text: string; // plain-text version, for email apps that don't show HTML (and spam filters like it)
  replyTo?: string; // where "Reply" goes
  // A one-time label for this email. If the same label is sent twice within
  // 24 hours, Resend sends the email only once (no duplicates on a retry).
  idempotencyKey: string;
};

// Throws an Error if the email could not be sent
export async function sendEmail(email: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("Missing RESEND_API_KEY or EMAIL_FROM in the environment variables");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": email.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      reply_to: email.replyTo,
    }),
    // Give up after 10 seconds, so the buyer never waits long for "Thank you"
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // Resend explains the problem in the reply, e.g. "API key is invalid"
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(`Resend refused the email (${response.status}): ${body?.message ?? "no details"}`);
  }
}
