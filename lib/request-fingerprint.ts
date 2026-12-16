// Turns the visitor's IP address into a scrambled code (a "hash"), for the
// inquiry rate limit (Step 11). SERVER ONLY.
//
// We never store the IP itself (it's personal data). HMAC-SHA256 with our own
// secret (RATE_LIMIT_SECRET) gives a 64-character code that can't be turned
// back into the IP, but the same IP always gives the same code.
import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

// Returns null when there's no secret or no IP. The per-email limit still works then;
// only the per-connection limit is skipped.
export async function getIpHash(): Promise<string | null> {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) {
    console.error("RATE_LIMIT_SECRET is missing: the per-connection inquiry limit is OFF.");
    return null;
  }

  // Vercel puts the visitor's real IP in these headers (and overwrites any
  // fake value a visitor sends). x-forwarded-for can be a list: the first is the visitor.
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-real-ip")?.trim() ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();

  if (!ip) return null;

  return createHmac("sha256", secret).update(ip).digest("hex");
}
