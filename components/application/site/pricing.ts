import { ALL_ENTRIES } from "@/components/application/docs/components-index";
import { TEMPLATES_LAUNCH } from "@/components/application/site/templates";

// The one source for Panelo's plans: the pricing cards, the structured data on the home page and
// /llms.txt all read these, so a price can't say one thing on the page and another to a search engine.

const freeCount = ALL_ENTRIES.filter((e) => e.tier === "free").length;

// Paid plans sell at `price`, and Dodo's products (lib/server/dodo.ts) are priced the same: change both together.
// Checkout keeps its code box free for partner codes.
// Until templates open, the plans say when they arrive.
// A limited code off every Pro plan: the bar at the top shows it and /checkout applies it. The same code must
// exist in Dodo's test and live modes, restricted to the Panelo products and expiring at `ends`.
export const SALE = { off: 30, code: "PANELO30", ends: new Date("2026-12-08T23:59:59+05:30").getTime() };
export const saleOn = () => Date.now() < SALE.ends;

const SOON = TEMPLATES_LAUNCH.open ? "" : `, from ${TEMPLATES_LAUNCH.date}`;
const SHARED = ["Use it in unlimited projects", "Keep the code forever"];
const PRO = ["Every Pro dashboard page", "Every Pro calendar", `Pro app templates${SOON}`, "Style skills: your coding agent builds new pages in a Pro page's style", "Base UI and agent-ready UI SDK editions", "Light and dark themes"];

// `plan` names the product /checkout sells; the free plan links to the catalogue instead.
export type Plan = { name: string; blurb: string; price: number | null; cta: string; plan?: "year" | "lifetime" | "startups"; featured?: boolean; features: string[] };

export const PLANS: Plan[] = [
  {
    name: "Starter",
    blurb: "The fundamentals of Panelo, free. Perfect for indie developers.",
    price: null,
    cta: "Browse free",
    features: ["Free user license", ...SHARED, "Free component updates", `${freeCount} free components`, `Free app template${SOON}`, "Base UI and agent-ready UI SDK editions", "Light and dark themes"],
  },
  {
    name: "1 Year of Updates",
    blurb: "Every Panelo Pro page, calendar and block.",
    price: 129,
    cta: "Buy now",
    plan: "year",
    features: ["Single-user license", ...SHARED, "Pro updates for 1 year", ...PRO],
  },
  {
    name: "Lifetime Access",
    blurb: "Every Panelo Pro page, calendar and block, updated forever.",
    price: 149,
    cta: "Buy now",
    plan: "lifetime",
    featured: true,
    features: ["Single-user license", ...SHARED, "Pro updates forever", ...PRO],
  },
  {
    name: "Unlimited for Startups",
    blurb: "Everything in Pro, licensed for up to 5 developers.",
    price: 249,
    cta: "Buy now",
    plan: "startups",
    features: ["5-user license", ...SHARED, "Pro updates forever", ...PRO],
  },
];

/** The cheapest paid plan, for "Pro from $X" lines. */
export const PRO_FROM = Math.min(...PLANS.flatMap((p) => (p.price === null ? [] : [p.price])));
