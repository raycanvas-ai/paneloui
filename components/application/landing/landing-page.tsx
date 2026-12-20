"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiAddLine, RiArrowRightLine, RiCheckLine, RiCloseLine, RiFileCopyLine, RiMenuLine, RiVercelFill } from "@remixicon/react";

import { ALL_ENTRIES, COMPONENT_SECTIONS, installCommand } from "@/components/application/docs/components-index";
import { AGENT_DEMO } from "@/components/application/docs/docs-shell";
import { FAQ } from "@/components/application/site/faq";
import { FeatureBento } from "@/components/application/landing/feature-bento";
import { ComponentGallery } from "@/components/application/landing/component-gallery";
import { HeroCarousel } from "@/components/application/landing/hero-carousel";
import { PageShowcase } from "@/components/application/landing/page-showcase";
import { StudioDemo } from "@/components/application/landing/studio-demo";
import { WallOfLoveSection } from "@/components/application/landing/wall-of-love";
import { INCLUDED, PLANS, PRO_FROM, PRO_INCLUDED, SALE, saleOn } from "@/components/application/site/pricing";
import { TEMPLATES_LAUNCH } from "@/components/application/site/templates";
import { AuthButton } from "@/components/application/site/auth-button";
import { CONTAINER, FOCUS, SECTION, TEXT_LINK } from "@/components/application/site/layout-classes";
import { GitHubLink } from "@/components/application/site/github-link";
import { Snow } from "@/components/application/site/snow";
import { pill } from "@/components/application/site/site-ui";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Logo } from "@/components/foundations/brand/logo";
import { Sheet, SheetContent, SheetTitle } from "@/components/panelo/ui/sheet";
import { track } from "@/lib/analytics";
import { cx } from "@/utils/cx";

const sectionOf = (id: string) => COMPONENT_SECTIONS.find((s) => s.id === id)?.entries ?? [];
const proCount = ALL_ENTRIES.filter((e) => e.tier === "pro").length;

// Root-relative hashes, so the header works the same on /templates as on the home page.
const NAV = [
  { label: "Components", href: "/components" },
  { label: "Templates", href: "/templates" },
  { label: "Agent demo", href: AGENT_DEMO },
  { label: "Pricing", href: "/#pricing" },
];

// The layout classes live in a plain module so server pages (blog, 404) can use them too; a "use client"
// module's exports reach server components as references, not strings.
export { CONTAINER, FOCUS, SECTION, TEXT_LINK };


/** "Label →", the arrow nudging on hover. */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cx(TEXT_LINK, "group inline-flex items-center gap-1 text-site-body-medium", className)}>
      {children}
      <RiArrowRightLine className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
    </Link>
  );
}

/** A section's opening line: the claim in ink, its support in grey, one sentence at heading size. */
export function Heading({ title, body, className, as: Tag = "h2" }: { title: ReactNode; body: ReactNode; className?: string; as?: "h1" | "h2" }) {
  return (
    <Tag className={cx("max-w-[720px] text-site-heading text-balance sm:text-site-display-sm", className)}>
      <span className="text-site-ink">{title}</span> <span className="text-site-muted">{body}</span>
    </Tag>
  );
}

/**
 * A product window, scaled from a 1280px-wide preview. Fitted to a phone that screen would
 * shrink to a quarter, so below `sm` it keeps a readable 720px and bleeds off the end edge.
 */
export function SiteHeader() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLocaleLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        router.push("/components?search");
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [router]);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 border-b bg-site-page/80 backdrop-blur-md transition-colors duration-200",
        scrolled ? "border-site-hairline" : "border-transparent",
      )}
    >
      <div className={cx(CONTAINER, "flex h-14 items-center justify-between gap-2 sm:gap-6")}>
        <div className="flex items-center gap-10">
          <Link href="/" className={cx("flex items-center gap-2 rounded-md", FOCUS)}>
            <Logo size={18} />
            <span className="text-site-body-medium text-site-ink">Panelo UI</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <Link key={item.label} href={item.href} className={cx(TEXT_LINK, "text-site-body")}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <GitHubLink className="hidden lg:inline-flex" />
          {/* A short reveal: the page behind it is heavy (live wall, iframes), and the browser freezes it
              for the whole transition, so the default 820ms read as stuck. */}
          <ThemeToggle appearance="segmented" size="small" transitionDuration={280} className="hidden sm:inline-flex" />
          <AuthButton className="hidden sm:inline-flex" />
          <Link href="/#pricing" className={pill("primary")}>
            Get Pro
          </Link>
          <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className={pill("ghost", "sm", "w-7 px-0 lg:hidden")}>
            <RiMenuLine aria-hidden />
          </button>
        </div>
      </div>
      {/* Below lg the links move into a drawer: it slides, traps focus, closes on Escape or a swipe. */}
      <Sheet side="right" open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent className="w-72 max-w-[85vw] gap-0 rounded-none border-0 bg-site-page p-0 lg:hidden" overlayClassName="lg:hidden">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex h-14 items-center justify-between px-5">
            <Link href="/" onClick={() => setMenuOpen(false)} className={cx("flex items-center gap-2 rounded-md", FOCUS)}>
              <Logo size={18} />
              <span className="text-site-body-medium text-site-ink">Panelo UI</span>
            </Link>
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className={pill("ghost", "sm", "w-7 px-0")}>
              <RiCloseLine aria-hidden />
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col border-t border-site-hairline px-5 py-3">
            {NAV.map((item) => (
              <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className={cx(TEXT_LINK, "py-3 text-site-question text-site-ink")}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex items-center gap-2 border-t border-site-hairline px-5 py-4">
            <ThemeToggle appearance="segmented" size="small" transitionDuration={280} />
            <AuthButton />
            <GitHubLink className="ms-auto" />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

/** shadcn/ui's mark: two parallel strokes, in the current text colour. */
function ShadcnMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" aria-hidden className={className}>
      <path d="M208 128 128 208M192 40 40 192" fill="none" stroke="currentColor" strokeWidth="32" strokeLinecap="round" />
    </svg>
  );
}

function Hero() {
  return (
    <section className="pt-8 sm:pt-10">
      <div className={cx(CONTAINER, "flex flex-col items-center text-center")}>
        <Link href="/templates" className={cx("group inline-flex items-center gap-2 rounded-full bg-site-pro py-0.5 ps-0.5 pe-3 text-site-body-medium text-site-pro-text shadow-site-pro transition-[filter] duration-150 hover:brightness-[0.97]", FOCUS)}>
          <span className="rounded-full bg-site-banner-via px-2 py-px text-site-chip text-site-on-banner">{TEMPLATES_LAUNCH.open ? "New" : "Soon"}</span>
          Whole-app Next.js templates
          <RiArrowRightLine className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </Link>
        <h1 className="mt-5 max-w-[960px] text-[2.5rem] leading-[1.05] tracking-[-0.04em] text-balance sm:text-[3rem] lg:text-[3.25rem]">
          <span className="text-site-ink">Whole dashboard pages for shadcn.</span> <span className="text-site-muted">On Base UI, or ready for AI&nbsp;agents.</span>
        </h1>
        <p className="mt-4 max-w-[680px] text-site-lead text-pretty text-site-muted">
          Analytics, tables, calendars and inboxes, each a complete page with its sidebar. One{" "}
          <span className="whitespace-nowrap text-site-ink">
            <ShadcnMark className="me-1 inline size-[0.9em] align-[-0.1em]" />
            shadcn
          </span>{" "}
          command installs the Base UI edition, or the{" "}
          <span className="whitespace-nowrap text-site-ink">
            <RiVercelFill aria-hidden className="me-1 inline size-[0.85em] align-[-0.05em]" />
            UI SDK
          </span>{" "}
          one AI agents can operate.
        </p>
        <div className="mt-7 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
          <Link href="/components" className={pill("primary", "lg")}>
            Browse components
          </Link>
          <Link href={AGENT_DEMO} className={pill("secondary", "lg")}>
            Watch an agent run it
          </Link>
        </div>
        {/* Panelo is new; the makers' track record isn't. Links to the wall, where every quote has its source. */}
        <Link href="/#love" className={cx(TEXT_LINK, "mt-5 text-site-body")}>
          From the makers of <span className="text-site-ink">snapcn</span> and <span className="text-site-ink">Ruixen UI</span>
        </Link>
      </div>
      <HeroCarousel />
    </section>
  );
}

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex min-h-10 w-full items-center gap-3 rounded-xl bg-site-surface py-1.5 ps-4 pe-1.5 shadow-site-raised ring-1 ring-site-hairline">
      <code className="min-w-0 flex-1 font-mono text-body-2-regular text-site-ink">
        <span className="text-site-faint select-none">$ </span>
        {command}
      </code>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy the install command"}
        onClick={async () => {
          await navigator.clipboard.writeText(command);
          track("install_command_copied", { command, surface: "landing" });
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        }}
        className={cx(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-site-muted transition-colors hover:bg-site-pill hover:text-site-ink",
          FOCUS,
        )}
      >
        {copied ? <RiCheckLine className="size-3.5" aria-hidden /> : <RiFileCopyLine className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}

/** Pages and their parts, a row per kind (see ComponentGallery). */
function GallerySection() {
  return (
    <section className={cx(CONTAINER, SECTION)}>
      <Heading title="Whole pages, and every part in them." body="Every sidebar installs on its own, or comes with its page." />
      <ComponentGallery />
    </section>
  );
}

const INSTALL_ITEMS = ["dashboard-pages-11", "agent-kit", "sidebars-1", "calendars-2", "revenue-chart", "login-pages-1"];

/** The registry command, its item name cycling through real registry items. */
function InstallLine() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % INSTALL_ITEMS.length), 2200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <code className="font-mono text-body-2-regular text-site-muted">
      <span className="text-site-faint select-none">$ </span>npx shadcn@latest add{" "}
      <span className="text-site-ink">{installCommand(`/components/${INSTALL_ITEMS[i]}`).replace("npx shadcn@latest add ", "")}</span>
    </code>
  );
}

function ComponentsSection() {
  return (
    <section className={cx(CONTAINER, SECTION)}>
      <Heading title="Components first, whole dashboards too." body="Charts, blocks and pages, installed as source with the shadcn CLI." />
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
        <InstallLine />
        <ArrowLink href="/components">All {ALL_ENTRIES.length} components</ArrowLink>
      </div>
      <FeatureBento />
    </section>
  );
}

/** Whole pages, live, in one window (see PageShowcase). */
function TemplatesSection() {
  return (
    <section id="pages" className={cx(CONTAINER, SECTION, "scroll-mt-14")}>
      <Heading title="Complete pages, not just parts." body="Every screen ships with its sidebar, data and states, ready to run." />
      <PageShowcase />
      <ArrowLink href="/templates" className="mt-8">
        Panelo CRM, a free whole-app template, is out. Two more arrive soon
      </ArrowLink>
    </section>
  );
}

const STUDIO_POINTS = [
  { title: "Click, then ask", body: "Select anything on your running app and say what should change. Text and styles edit by hand too." },
  { title: "Your agent, your repo", body: "Claude Code or Codex makes the edit in your source, on your machine. Every change can be undone." },
  { title: "Commit or open a PR", body: "Drop in Pro pages and blocks, then commit or open a pull request without leaving the canvas.", pro: true },
];

/** Panelo Studio: free to start, Pro adds the library and Commit & PR (see panelo-studio). */
function StudioSection() {
  return (
    <section id="studio" className={cx(CONTAINER, SECTION, "scroll-mt-14")}>
      <Heading title="Edit your app on a canvas." body="Click anything, say what to change, and your own agent writes the code. Panelo Studio is free in beta." />
      <div className="mt-8 max-w-[340px]">
        <CopyCommand command="npx panelo-studio" />
      </div>
      <StudioDemo />
      <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-3">
        {STUDIO_POINTS.map((p) => (
          <div key={p.title}>
            <h3 className="flex items-center gap-2 text-site-question text-site-ink">
              {p.title}
              {p.pro ? <span className="rounded-full bg-site-pro px-2 text-[12px] leading-5 font-medium text-site-pro-text">Pro</span> : null}
            </h3>
            <p className="mt-1 text-site-body text-pretty text-site-muted">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Plans as cards on one grid. Every card stacks the same rows in the same order (name, line,
 * price, button, list), so names, prices and buttons line up across the row. The featured card
 * is lifted with a surface, ring and shadow, not colour.
 */
function PricingSection() {
  // The page is prerendered, so the sale is assumed on and checked again in the browser: once it ends the
  // cards drop to the plain price, matching /checkout, which stops applying the code at the same moment.
  const [sale, setSale] = useState(true);
  // The buyer's time zone rides along to /checkout, which charges India in rupees (see the route).
  const [tz, setTz] = useState("");
  useEffect(() => {
    setSale(saleOn());
    setTz(Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");
  }, []);
  return (
    <section id="pricing" className={cx(CONTAINER, SECTION, "scroll-mt-14")}>
      <Heading title="Pay once, own the code." body="No subscription. One payment gets every Pro page, calendar and app template." />
      {/* Each card says only what sets its plan apart; what every plan shares is said once, below. */}
      <ul className="mt-14 grid gap-x-3 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => (
          <li
            key={plan.name}
            className={cx("relative flex flex-col rounded-[20px] p-1.5 ring-1 ring-inset", plan.featured ? "bg-site-pro ring-site-pro-icon/25" : "bg-site-preview ring-site-hairline")}
          >
            {/* On the card's top edge, so it never squeezes the plan name onto two lines. */}
            {plan.featured && (
              <span className="absolute -top-[11px] left-1/2 z-10 inline-flex h-[22px] -translate-x-1/2 items-center rounded-full bg-site-pro-icon px-2.5 text-site-chip whitespace-nowrap text-white">
                Most popular
              </span>
            )}
            {/* Inner panel: radius 20 − 6 padding = 14. */}
            <div className="flex flex-col rounded-[14px] bg-site-surface p-5 shadow-site-raised">
              <h3 className="truncate text-site-plan text-site-ink">{plan.name}</h3>
              {/* Two lines reserved, so a shorter blurb doesn't lift this card's price above its neighbours'. */}
              <p className="mt-1.5 min-h-[2.75rem] text-site-body text-pretty text-site-muted">{plan.blurb}</p>
              {/* Price row: struck list price, the price paid, and a two-line note beside it. The sale code applies
                  itself at /checkout, so the card never asks for it. */}
              <div className="mt-6 flex items-end gap-2 tabular-nums">
                <span className="text-site-price leading-none text-site-ink">{plan.price === null ? "Free" : `$${sale ? plan.price - SALE.off : plan.price}`}</span>
                <span className="flex flex-col pb-0.5 text-[12px] leading-[1.35] whitespace-nowrap">
                  {plan.list ? (
                    <span className="text-site-faint line-through decoration-1">
                      <span className="sr-only">Was </span>${plan.list}
                    </span>
                  ) : (
                    <span className="text-site-muted">all the basics</span>
                  )}
                  <span className="text-site-muted">{plan.price === null ? "no card required" : "paid once"}</span>
                </span>
              </div>
              {/* Buying is a POST, so crawlers and link prefetching never open checkout sessions. */}
              {plan.plan ? (
                <form method="post" action="/checkout" className="mt-6">
                  <input type="hidden" name="plan" value={plan.plan} />
                  <input type="hidden" name="tz" value={tz} />
                  {/* Autocapture adds the plan to the click, so pricing clicks split by plan before checkout opens. */}
                  <button type="submit" data-ph-capture-attribute-plan={plan.plan} className={pill(plan.featured ? "primary" : "secondary", "lg", "w-full")}>
                    {plan.cta}
                  </button>
                </form>
              ) : (
                <Link href="/components" className={pill("secondary", "lg", "mt-6 w-full")}>
                  {plan.cta}
                </Link>
              )}
            </div>
            {/* What sets the plan apart in ink, then what it shares with the others, quieter, under a rule. */}
            <ul className="flex flex-col gap-2.5 px-3.5 pt-4.5 pb-4">
              {plan.highlights.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-site-body text-site-ink">
                  <span className="flex h-[1lh] shrink-0 items-center">
                    <RiCheckLine className={cx("size-4", plan.featured ? "text-site-pro-icon" : "text-site-faint")} aria-hidden />
                  </span>
                  {line}
                </li>
              ))}
              {[...(plan.price === null ? [] : PRO_INCLUDED), ...INCLUDED].map((line, i) => (
                <li
                  key={line}
                  className={cx("flex items-start gap-2.5 text-site-body text-site-muted", i === 0 && "mt-2 border-t border-site-hairline pt-4.5")}
                >
                  <span className="flex h-[1lh] shrink-0 items-center">
                    <RiCheckLine className="size-4 text-site-faint" aria-hidden />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-site-body text-pretty text-site-muted">
        One-time payment through Dodo Payments, our merchant of record.{" "}
        <Link href="/legal/licence" className={cx(TEXT_LINK, "underline underline-offset-4")}>
          Licence
        </Link>{" "}
        ·{" "}
        <Link href="/legal/refunds" className={cx(TEXT_LINK, "underline underline-offset-4")}>
          Refunds
        </Link>
      </p>
    </section>
  );
}


function FaqSection() {
  return (
    <section className={cx(CONTAINER, SECTION, "grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] lg:gap-16")}>
      <Heading title="Questions." body="From install to dark mode." className="self-start lg:sticky lg:top-28" />
      <div className="border-t border-site-hairline">
        {FAQ.map((item) => (
          <details key={item.q} className="group border-b border-site-hairline">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-site-question text-site-ink outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring [&::-webkit-details-marker]:hidden">
              {item.q}
              <RiAddLine
                className="size-4 shrink-0 text-site-faint transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                aria-hidden
              />
            </summary>
            <p className="-mt-1 max-w-[580px] pb-6 text-site-text text-pretty text-site-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

type FooterLink = { label: string; href: string };
type FooterGroup = { title: string; href?: string; links: FooterLink[]; more?: FooterLink };

const shipped = (id: string): FooterLink[] =>
  sectionOf(id)
    .filter((e) => e.status === "shipped")
    .map((e) => ({ label: e.name, href: e.href }));

const group = (id: string, title: string): FooterGroup => ({ title, href: `/components#${id}`, links: shipped(id) });

// The guides linked from every page: the pillar posts and the comparisons buyers search for.
const FOOTER_GUIDES: FooterLink[] = [
  { label: "Vercel's UI SDK explained", href: "/blog/vercel-ui-sdk-explained" },
  { label: "What is agent-ready UI?", href: "/blog/what-is-agent-ready-ui" },
  { label: "shadcn heatmap chart", href: "/blog/shadcn-heatmap-chart" },
  { label: "GitHub contribution graph in React", href: "/blog/github-contribution-graph-react" },
  { label: "Tremor alternative", href: "/blog/tremor-alternative" },
  { label: "shadcnblocks alternative", href: "/blog/shadcnblocks-alternative" },
  { label: "Tailwind Plus alternative", href: "/blog/tailwind-plus-catalyst-alternative" },
  { label: "Design tokens in Tailwind CSS v4", href: "/blog/design-tokens-tailwind-v4" },
];

// Five columns, each a stack of groups, so short lists sit under each other instead of leaving holes.
// Every component and the key guides get one link each: a way in from any page, for people and crawlers.
const FOOTER_COLUMNS: FooterGroup[][] = [
  [group("analytics", "Analytics"), group("tables", "Tables"), { ...group("workflows", "Workflows"), more: { label: "All components", href: "/components" } }],
  [group("charts", "Charts"), group("projects", "Projects"), group("inbox", "Inbox"), group("chat", "Chat"), group("settings", "Settings")],
  [group("calendars", "Calendars"), group("login-pages", "Logins"), group("profile-pages", "Profiles"), group("sidebars", "Sidebars"), group("elements", "Elements")],
  [{ title: "Guides", href: "/blog", links: FOOTER_GUIDES, more: { label: "All guides", href: "/blog" } }],
  [
    {
      title: "Product",
      links: [
        { label: "Components", href: "/components" },
        { label: "Templates", href: "/templates" },
        { label: "Agent demo", href: AGENT_DEMO },
        { label: "Pricing", href: "/#pricing" },
        { label: "Blog", href: "/blog" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Licence", href: "/legal/licence" },
        { label: "Terms", href: "/legal/terms" },
        { label: "Privacy", href: "/legal/privacy" },
        { label: "Refunds", href: "/legal/refunds" },
      ],
    },
    {
      title: "Our network",
      links: [
        { label: "Raycanvas", href: "https://raycanvas.ai" },
        { label: "Shadcn Labs", href: "https://x.com/shadcnlabs" },
        { label: "Ruixen UI", href: "https://ruixen.com" },
        { label: "snapcn", href: "https://snapcn.dev" },
      ],
    },
  ],
];

const FOOTER_HEADING = "w-fit text-site-body-medium text-site-ink";

// The CTA's art: the two hands from Michelangelo's Creation of Adam (public domain, Wikimedia Commons), as a halftone.
// /brand/hands-density.png is baked offline from the fresco: each pixel is how dense the dots should be there
// (skin from its warmth against the plaster, his contour strokes cut as gaps between fingers, shading for form,
// and a fade away from the fingertips so it never ends in a hard edge). Dots are drawn here, at a fixed pitch, so
// they stay crisp at any width and take the theme's blue.
// touchX/touchY: where the fingertips meet; reach: how far above them the top of Adam's hand sits (shares of the map).
// Above that only God's upper arm remains, already faded to scattered dots, so the card may crop it.
const HANDS = { src: "/brand/hands-density.png", width: 830, height: 225, touchX: 386 / 830, touchY: 117 / 225, reach: 99 / 225 };
const PITCH = 3;
const DOT = 2;
// 8×8 Bayer matrix: an ordered dither, the even printed-grid look of the reference.
const BAYER8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
let handsMap: Promise<ImageData> | null = null;
const loadHands = () =>
  (handsMap ??= new Promise<ImageData>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = HANDS.width;
      c.height = HANDS.height;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      resolve(ctx.getImageData(0, 0, HANDS.width, HANDS.height));
    };
    img.onerror = reject;
    img.src = HANDS.src;
  }));

/**
 * Draws the hands behind a card's copy, fingertips meeting just above the card's heading, sized so the whole
 * picture fits inside the card. The copy keeps itself readable with a halo in the card's colour (TEXT_HALO).
 * On first view the dots settle in from the fingertips outward; not with reduced motion.
 */
function HalftoneHands() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const card = canvas?.parentElement;
    if (!canvas || !card) return;
    let dots: { x: number; y: number; delay: number }[] = [];
    let frame = 0;
    let revealed = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = 0;

    const paint = (now: number) => {
      const ctx = canvas.getContext("2d")!;
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      // Before the card is seen nothing shows; once the reveal has run, everything does.
      const t = revealed ? Infinity : start ? now - start : -1;
      for (const d of dots) if (t >= d.delay) ctx.fillRect(d.x, d.y, DOT, DOT);
      if (start && !revealed) {
        if (t < 1200) frame = requestAnimationFrame(paint);
        else revealed = true;
      }
    };

    const layout = async () => {
      const map = await loadHands();
      const { width: w, height: h } = card.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Fingertips meet on the centre line, just above the heading; the art is as large as the room above allows
      // with Adam's hand whole, and never much wider than the card (on phones the arms fade out past the edges).
      const heading = card.querySelector("h2")?.getBoundingClientRect();
      const tx = w / 2;
      const ty = heading ? heading.top - card.getBoundingClientRect().top - 10 : h / 3;
      const aspect = HANDS.width / HANDS.height;
      const artH = Math.min((ty - 8) / HANDS.reach, (w * 1.1) / aspect);
      const artW = artH * aspect;
      const artX = tx - HANDS.touchX * artW;
      const artY = ty - HANDS.touchY * artH;
      const far = Math.hypot(w, h) / 2;
      dots = [];
      for (let j = 0, y = 0; y < h; j++, y += PITCH) {
        for (let i = 0, x = 0; x < w; i++, x += PITCH) {
          const u = Math.floor(((x - artX) / artW) * HANDS.width);
          const v = Math.floor(((y - artY) / artH) * HANDS.height);
          if (u < 0 || v < 0 || u >= HANDS.width || v >= HANDS.height) continue;
          const density = map.data[(v * HANDS.width + u) * 4] / 255;
          if (density <= (BAYER8[(j % 8) * 8 + (i % 8)] + 0.5) / 64) continue;
          // Settle in from the fingertips: nearer dots first, with a little scatter.
          const delay = (Math.hypot(x - tx, y - ty) / far) * 900 + ((i * 73856093) ^ (j * 19349663)) % 250;
          dots.push({ x, y, delay });
        }
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };

    const ro = new ResizeObserver(() => void layout());
    ro.observe(card);
    // Reveal once, the first time the card comes into view.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || revealed || start) return;
      start = performance.now();
      frame = requestAnimationFrame(paint);
      io.disconnect();
    }, { threshold: 0.35 });
    if (!revealed) io.observe(card);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full text-site-banner-via" />;
}

// A soft halo in the card's own colour (site-preview, the grey of the pricing cards) around every glyph: the dots behind thin out right at the letters only,
// so the copy reads cleanly while the hands stay whole around it.
const TEXT_HALO =
  "[text-shadow:0_0_4px_var(--color-site-preview),0_0_10px_var(--color-site-preview),0_0_18px_var(--color-site-preview),0_0_28px_var(--color-site-preview)]";

/** The last ask before the footer: start free, or take Pro. */
function CtaSection() {
  return (
    <section className={cx(CONTAINER, "pb-20 sm:pb-28")}>
      <div className="relative flex flex-col items-center overflow-hidden rounded-3xl bg-site-preview px-6 pt-24 pb-12 ring-1 ring-site-hairline ring-inset text-center sm:pt-28 sm:pb-14">
        <HalftoneHands />
        <h2 className={cx("relative max-w-[640px] text-site-heading text-balance sm:text-site-display-sm", TEXT_HALO)}>
          <span className="text-site-ink">Ship the dashboard.</span> <span className="text-site-muted">Let agents run it.</span>
        </h2>
        <p className={cx("relative mt-4 max-w-[520px] text-site-lead text-pretty text-site-muted", TEXT_HALO)}>
          Start with the free components, or get every Pro page from ${PRO_FROM} once.
        </p>
        <div className="relative mt-8 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
          <Link href="/#pricing" className={pill("primary", "lg")}>
            Get Pro
          </Link>
          <Link href="/components" className={pill("secondary", "lg")}>
            Browse components
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-site-hairline">
      <nav aria-label="Footer" className={cx(CONTAINER, "grid grid-cols-2 gap-x-8 gap-y-12 pt-16 pb-14 sm:grid-cols-3 lg:grid-cols-5")}>
        {FOOTER_COLUMNS.map((column, i) => (
          <div key={i} className="flex flex-col gap-12">
            {column.map((g) => (
              <div key={g.title} className="flex flex-col gap-3">
                {g.href ? (
                  <Link href={g.href} className={cx(FOCUS, "rounded-sm", FOOTER_HEADING)}>
                    {g.title}
                  </Link>
                ) : (
                  <span className={FOOTER_HEADING}>{g.title}</span>
                )}
                <ul className="flex flex-col gap-2.5">
                  {g.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={cx(TEXT_LINK, "text-site-body")}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                {g.more && (
                  <ArrowLink href={g.more.href} className="w-fit text-site-ink">
                    {g.more.label}
                  </ArrowLink>
                )}
              </div>
            ))}
          </div>
        ))}
      </nav>
      <div className={cx(CONTAINER, "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-site-hairline py-8 text-site-body text-site-faint")}>
        <Link href="/" className={cx("flex items-center gap-2 rounded-md", FOCUS)}>
          <Logo size={16} />
          <span className="text-site-body-medium text-site-ink">Panelo UI</span>
        </Link>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          © 2026
          <a href="https://raycanvas.ai" className={cx(TEXT_LINK, "inline-flex items-center gap-1")}>
            {/* The mark as a mask in ink, so it matches the Shadcn Labs logo in both themes. */}
            <span
              aria-hidden
              className="inline-block size-4 bg-site-ink"
              style={{ maskImage: "url(/brand/raycanvas-mark.svg)", maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center" }}
            />
            Raycanvas AI
          </a>
          <span>· All rights reserved · Backed by</span>
          <a href="https://x.com/shadcnlabs" className={cx(TEXT_LINK, "inline-flex items-center gap-1")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a 16px avatar, not worth next/image */}
            <img src="/brand/shadcn-labs.png" alt="" width={16} height={16} className="size-4 rounded" />
            Shadcn Labs
          </a>
        </p>
        <p>React 19 · Next.js 16 · Tailwind CSS v4 · Base UI · Vercel UI SDK</p>
      </div>
    </footer>
  );
}

/** panelo.com's home: the marketing page, every section built from the library's own live components. */
export function LandingPage() {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-site-page font-sans text-site-ink">
      <Snow />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <GallerySection />
        <ComponentsSection />
        <TemplatesSection />
        <StudioSection />
        <WallOfLoveSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
