import { after } from "next/server";

import { capture, visitorId } from "@/lib/server/analytics";
import { getUser } from "@/lib/server/auth";
import { PLANS, SALE, saleOn } from "@/components/application/site/pricing";
import { dodo, limited, mode, PRODUCTS, siteOrigin } from "@/lib/server/dodo";

// POST /checkout (form field `plan`: year | lifetime | startups) opens a Dodo checkout. Dodo's products are
// priced at the site price; while the sale runs its code is applied, otherwise the code box stays free.
// This creates the session server-side (prefilled email, metadata) and redirects to it.
// POST only: a GET would let crawlers and link prefetching create sessions. GET goes back to pricing.

// Only plans on the pricing page sell.
const SELLING = new Set<string>(PLANS.flatMap((p) => (p.plan ? [p.plan] : [])));

export function GET(request: Request) {
  return Response.redirect(`${siteOrigin(request)}/#pricing`, 303);
}

export async function POST(request: Request) {
  const origin = siteOrigin(request);
  if (limited("checkout", request, 10)) return new Response("Too many checkout attempts. Try again in a few minutes.", { status: 429 });

  const form = await request.formData().catch(() => null);
  const plan = String(form?.get("plan") ?? "");
  // Indian cards often decline foreign-currency charges, and UPI only shows for rupees, so India pays in INR
  // (Dodo converts the price and the sale code). Told by the browser's time zone: the site sits behind Caddy,
  // with no geo header. ponytail: India only; widen to adaptive currency if other markets decline USD.
  const currency = ["Asia/Kolkata", "Asia/Calcutta"].includes(String(form?.get("tz") ?? "")) ? "INR" : "USD";
  // Own keys only: "constructor" or "__proto__" must not resolve to something on the prototype.
  const product = SELLING.has(plan) && Object.hasOwn(PRODUCTS[mode()], plan) ? PRODUCTS[mode()][plan as keyof (typeof PRODUCTS)["test_mode"]] : null;
  if (!product) return Response.redirect(`${origin}/#pricing`, 303);
  if (!process.env.DODO_PAYMENTS_API_KEY) return new Response("Checkout isn't configured: set DODO_PAYMENTS_API_KEY.", { status: 503 });

  // Signed in: prefill the email and tie the licence to this account. Signed out: the licence is
  // claimed later by whoever signs in with the email used at checkout.
  const user = await getUser(request).catch(() => null);
  // The browser's PostHog id rides along in the metadata, so the webhook's purchase joins this visitor's journey.
  const visitor = visitorId(request);
  const session = await dodo<{ checkout_url?: string }>("/checkouts", {
    method: "POST",
    body: JSON.stringify({
      product_cart: [{ product_id: product, quantity: 1 }],
      // USD to match the prices on the site (rupees for India, above); Dodo would otherwise pick by location.
      billing_currency: currency,
      ...(saleOn() && { discount_code: SALE.code }),
      // Dodo appends ?payment_id=…&status=…, which /account uses to record the licence straight away.
      return_url: `${origin}/account`,
      ...(user?.email && { customer: { email: user.email, name: user.name ?? user.email } }),
      // Namespaced: this Dodo business also runs snapcn, whose webhook acts on `user_id` and `product`.
      // Panelo's keys never collide with those, so snapcn ignores Panelo's payments at its first check.
      metadata: { ...(user && { panelo_user_id: user.id }), ...(visitor && { panelo_ph_id: visitor }) },
    }),
  });
  // Redirect only to Dodo's own checkout, whatever the response holds.
  const target = URL.canParse(session?.checkout_url ?? "") ? new URL(session!.checkout_url!) : null;
  const opened = Boolean(target && target.protocol === "https:" && /(^|\.)dodopayments\.com$/.test(target.hostname));
  after(() =>
    capture(opened ? "checkout_started" : "checkout_failed", user?.id ?? visitor, { plan, currency, signed_in: Boolean(user), $current_url: request.headers.get("referer") }, { request }),
  );
  if (!opened) {
    return new Response("Checkout is unavailable right now. Please try again in a minute.", { status: 502 });
  }
  return Response.redirect(target!.href, 303);
}
