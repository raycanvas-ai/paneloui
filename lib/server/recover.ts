import { and, eq, gt } from "drizzle-orm";

import { getDb } from "@/lib/server/db";
import { SALE, saleOn } from "@/components/application/site/pricing";
import { mode, PRODUCTS, type DodoPayment, type Plan } from "@/lib/server/dodo";
import { licenses } from "@/lib/server/schema";

const NAMES: Record<Plan, string> = { year: "Panelo Pro, 1 year of updates", lifetime: "Panelo Pro, lifetime", startups: "Panelo Pro for startups" };
const CHECKOUT: Record<ReturnType<typeof mode>, string> = { test_mode: "https://test.checkout.dodopayments.com", live_mode: "https://checkout.dodopayments.com" };

// Most failed buyers retry within minutes (another card, a wallet), so the email waits first and only goes if
// that email still has no licence bought after the failure. ponytail: an in-request wait, fine inside the
// function's 300s; move to a Vercel Schedule or queue if the wait ever needs to be longer.
const WAIT_MS = 4 * 60_000;

/**
 * Emails a buyer whose payment failed a one-click way back: Dodo's own checkout link for the same plan,
 * email prefilled. A static link, so mail scanners opening it never create sessions on our side; the licence
 * is claimed by email at sign-in, as for any signed-out purchase. Needs RESEND_API_KEY and PANELO_MAIL_FROM
 * (a sender on a domain verified in Resend); without them it does nothing.
 */
export async function sendRetryEmail(payment: DodoPayment, plan: Plan) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.PANELO_MAIL_FROM;
  const email = payment.customer.email?.toLowerCase();
  if (!key || !from || !email) return;

  await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  const bought = await getDb().query.licenses.findFirst({ where: and(eq(licenses.email, email), gt(licenses.createdAt, new Date(payment.created_at))) });
  if (bought) return;

  // The sale price they tried to pay, while the sale runs (Dodo's static links take `discountCode`).
  const link = `${CHECKOUT[mode()]}/buy/${PRODUCTS[mode()][plan]}?quantity=1&email=${encodeURIComponent(email)}${saleOn() ? `&discountCode=${SALE.code}` : ""}`;
  const text = [
    "Hi,",
    "",
    `Your payment for ${NAMES[plan]} didn't go through, so nothing was charged. This is usually the bank: a card that blocks foreign or online payments, a limit, or a missed confirmation step.`,
    "",
    `You can try again here, with another card or a wallet: ${link}`,
    "",
    "If it keeps failing, reply to this email and we'll sort it out.",
    "",
    "Panelo UI",
  ].join("\n");

  // Resend drops a repeat with the same idempotency key, so a webhook Dodo sends twice mails once.
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `panelo-retry-${payment.payment_id}` },
    // Replies land in support@, which Cloudflare Email Routing forwards to the team.
    body: JSON.stringify({ from, to: email, reply_to: "support@paneloui.com", subject: "Your Panelo payment didn't go through", text }),
  }).catch(() => {});
}
