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
// Christmas 2026: $22 off every plan ($107 / $127 / $227), the smallest flat cut that puts every plan at least
// 40% under its struck list price, so the bar reads "40% off". XMAS22 exists in both Dodo modes, flat $22 USD,
// limited to the three Panelo products, expiring 2026-12-31 23:59:59 IST.
export const SALE = { name: "Christmas sale", off: 22, code: "XMAS22", ends: new Date("2026-12-31T23:59:59+05:30").getTime() };
export const saleOn = () => Date.now() < SALE.ends;

const SOON = TEMPLATES_LAUNCH.open ? "" : TEMPLATES_LAUNCH.date === "soon" ? ", coming soon" : `, from ${TEMPLATES_LAUNCH.date}`;
const SHARED = ["Use it in unlimited projects", "Keep the code forever"];
const PRO = ["Every Pro dashboard page", "Every Pro calendar", `Pro app templates${SOON}`, "Style skills: your coding agent builds new pages in a Pro page's style", "Panelo Studio with the Pro library and Commit & PR", "Base UI and agent-ready UI SDK editions", "Light and dark themes"];

// `plan` names the product /checkout sells; the free plan links to the catalogue instead.
// `list` is the full price the card strikes through beside what a buyer pays today.
// `highlights` are the few lines that set a plan apart, for its card; everything plans share is said once
// under a rule on each card (INCLUDED, PRO_INCLUDED). `features` stays the full list, for structured data and /llms.txt.
export type Plan = { name: string; blurb: string; price: number | null; list?: number; cta: string; plan?: "year" | "lifetime" | "startups"; featured?: boolean; highlights: string[]; features: string[] };

export const INCLUDED = ["Unlimited projects", "Keep the code forever", "Base UI and UI SDK editions", "Light and dark themes"];
// Short enough for one line on the narrowest card.
export const PRO_INCLUDED = [TEMPLATES_LAUNCH.open ? "Pro app templates" : "Pro app templates, soon", "Style skills for agents"];

export const PLANS: Plan[] = [
  {
    name: "Starter",
    blurb: "The fundamentals of Panelo, free, for indie developers.",
    price: null,
    cta: "Browse free",
    highlights: [`${freeCount} free components`, "Free component updates", "Free CRM app template", "Studio visual editor, free beta"],
    features: ["Free user license", ...SHARED, "Free component updates", `${freeCount} free components`, `Free app template${SOON}`, "Panelo Studio visual editor (free beta)", "Base UI and agent-ready UI SDK editions", "Light and dark themes"],
  },
  {
    name: "1 Year of Updates",
    blurb: "Every Pro page, calendar and block.",
    price: 129,
    list: 179,
    cta: "Buy now",
    plan: "year",
    highlights: ["Pro pages and calendars", "Pro updates for 1 year", "1 developer", "Studio with Pro blocks and PRs"],
    features: ["Single-user license", ...SHARED, "Pro updates for 1 year", ...PRO],
  },
  {
    name: "Lifetime Access",
    blurb: "Every Pro page, calendar and block, updated forever.",
    price: 149,
    list: 219,
    cta: "Buy now",
    plan: "lifetime",
    featured: true,
    highlights: ["Pro pages and calendars", "Pro updates forever", "1 developer", "Studio with Pro blocks and PRs"],
    features: ["Single-user license", ...SHARED, "Pro updates forever", ...PRO],
  },
  {
    name: "Unlimited for Startups",
    blurb: "Everything in Pro, for up to 5 developers.",
    price: 249,
    list: 419,
    cta: "Buy now",
    plan: "startups",
    highlights: ["Pro pages and calendars", "Pro updates forever", "Up to 5 developers", "Studio with Pro blocks and PRs"],
    features: ["5-user license", ...SHARED, "Pro updates forever", ...PRO],
  },
];

/** The sale as a share of each card's struck list price (lists are set so every plan lands on the same 50%), for the bar. */
export const SALE_PCT = Math.min(...PLANS.flatMap((p) => (p.price !== null && p.list ? [Math.round(100 * (1 - (p.price - SALE.off) / p.list))] : [])));

/** The cheapest paid plan, for "Pro from $X" lines. */
export const PRO_FROM = Math.min(...PLANS.flatMap((p) => (p.price === null ? [] : [p.price])));
