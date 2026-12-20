"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  RiBook2Line,
  RiCalendar2Line,
  RiChatSmileAiLine,
  RiFlowChart,
  RiInbox2Line,
  RiLoader4Line,
  RiMegaphoneLine,
  RiMicLine,
  RiStockLine,
  RiTaskLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

import { ScreenFrame } from "@/components/application/docs/preview-frames";
import { FOCUS } from "@/components/application/site/layout-classes";
import { cx } from "@/utils/cx";

const PAGES: { slug: string; label: string; icon: RemixiconComponentType }[] = [
  { slug: "dashboard-pages-18", label: "Agent chat", icon: RiChatSmileAiLine },
  { slug: "dashboard-pages-20", label: "Bookkeeping", icon: RiBook2Line },
  { slug: "dashboard-pages-21", label: "Stock research", icon: RiStockLine },
  { slug: "dashboard-pages-14", label: "Issue tracker", icon: RiTaskLine },
  { slug: "dashboard-pages-10", label: "Workflow builder", icon: RiFlowChart },
  { slug: "dashboard-pages-19", label: "Content studio", icon: RiMicLine },
  { slug: "dashboard-pages-12", label: "Marketing", icon: RiMegaphoneLine },
  { slug: "dashboard-pages-7", label: "Team inbox", icon: RiInbox2Line },
  { slug: "calendars-4", label: "Appointments", icon: RiCalendar2Line },
];

// A still of each page at the frame's own 1280×855 canvas, in both themes, so a tab paints the
// real page at once and the live one takes over in place when it has drawn: no blank frame.
// Once the first live page is up, every still of the current theme loads in the background, so a
// first click paints at once too; decoding="sync" keeps a cached still from skipping a frame.
const still = (slug: string, theme: "light" | "dark", w: number) => `/showcase/${slug}-${theme}-${w}.webp`;
const stillSet = (slug: string, theme: "light" | "dark") => [1280, 2560].map((w) => `${still(slug, theme, w)} ${w}w`).join(", ");
const SIZES = "(min-width: 1152px) 1086px, (min-width: 640px) calc(100vw - 66px), 720px";

// The tab strip fades only on the side that has more to scroll to.
const FADE = 32;
const edgeMask = (start: boolean, end: boolean): CSSProperties => {
  if (!start && !end) return {};
  const mask = `linear-gradient(to right, ${start ? `transparent, black ${FADE}px` : "black"}, ${end ? `black calc(100% - ${FADE}px), transparent` : "black"})`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

/** Whole pages, live, in one window: icon tabs along its top edge, the page beneath, a way out to it full screen. */
export function PageShowcase() {
  const [tab, setTab] = useState(PAGES[0].slug);
  const [visited, setVisited] = useState(() => new Set([PAGES[0].slug]));
  const [loaded, setLoaded] = useState(() => new Set<string>());
  const [edges, setEdges] = useState({ start: false, end: false });
  const strip = useRef<HTMLDivElement>(null);
  // Which theme's stills to fetch ahead: the other theme's stay lazy and hidden, so never load.
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);

  const readEdges = () => {
    const el = strip.current;
    if (!el) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  };

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    readEdges();
    const ro = new ResizeObserver(readEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The picked tab slides fully into view, nudged toward the middle, without scrolling the page.
  useLayoutEffect(() => {
    const el = strip.current;
    const picked = el?.querySelector<HTMLElement>("[data-selected]");
    if (!el || !picked) return;
    const left = picked.offsetLeft - (el.clientWidth - picked.offsetWidth) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [tab]);

  const pick = (next: string | null) => {
    if (next === null) return;
    setTab(next);
    setVisited((v) => (v.has(next) ? v : new Set(v).add(next)));
  };

  const markLoaded = (slug: string) => setLoaded((l) => (l.has(slug) ? l : new Set(l).add(slug)));
  const loading = !loaded.has(tab);
  const warm = loaded.size > 0;
  const ahead = (theme: boolean) => (warm && dark === theme ? "eager" : "lazy");

  return (
    <Tabs value={tab} onValueChange={pick} className="mt-10 rounded-[20px] bg-site-surface p-2 shadow-site-raised ring-1 ring-site-hairline">
      <div className="flex items-center gap-2 ps-1">
        <div
          ref={strip}
          onScroll={readEdges}
          style={edgeMask(edges.start, edges.end)}
          className="min-w-0 flex-1 overflow-x-auto rounded-full bg-site-pill p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <TabsList aria-label="Pages" className="relative flex w-max gap-0.5">
            <TabsIndicator className="absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-site-surface shadow-site-raised dark:bg-white/[0.13] transition-[left,width] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none" />
            {PAGES.map(({ slug, label, icon: Icon }) => (
              <TabsTab
                key={slug}
                value={slug}
                className={cx(
                  "group relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-site-body-medium whitespace-nowrap text-site-muted transition-[color,scale] duration-150 ease-out select-none hover:text-site-ink active:scale-[0.97] data-selected:text-site-ink motion-reduce:transition-colors",
                  FOCUS,
                )}
              >
                <Icon
                  aria-hidden
                  className="size-4 shrink-0 text-site-faint transition-colors duration-150 group-hover:text-site-ink group-data-selected:text-site-ink"
                />
                {label}
              </TabsTab>
            ))}
          </TabsList>
        </div>
        {/* Fixed slot, so the row never shifts. The spinner waits 300ms: a quick load shows nothing. */}
        <span aria-hidden className="grid size-6 shrink-0 place-items-center">
          {loading && (
            <RiLoader4Line className="size-[18px] animate-spin text-site-faint transition-opacity delay-300 duration-150 starting:opacity-0 motion-reduce:animate-none" />
          )}
        </span>
      </div>
      {/* Every page you've opened stays mounted and live (hidden, not removed), so switching back is instant,
          with no reload. */}
      {PAGES.map(({ slug, label }) => (
        <TabsPanel key={slug} value={slug} keepMounted aria-busy={slug === tab && loading} className="mt-2 outline-none">
          {/* Below 640px the page keeps a readable 720px canvas and is cut at the window's edge, not shrunk to a stamp. */}
          <div className="overflow-hidden rounded-[12px] bg-site-preview ring-1 ring-site-hairline">
            <div className="relative aspect-[1280/855] w-[720px] sm:w-auto">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebPs with their own srcset */}
              <img
                src={still(slug, "light", 1280)}
                srcSet={stillSet(slug, "light")}
                sizes={SIZES}
                alt=""
                loading={ahead(false)}
                decoding="sync"
                className="absolute inset-0 size-full dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebPs with their own srcset */}
              <img
                src={still(slug, "dark", 1280)}
                srcSet={stillSet(slug, "dark")}
                sizes={SIZES}
                alt=""
                loading={ahead(true)}
                decoding="sync"
                className="absolute inset-0 hidden size-full dark:block"
              />
              {visited.has(slug) && (
                <ScreenFrame>
                  <iframe
                    src={`/preview/${slug}`}
                    title={`${label}, live`}
                    loading="lazy"
                    // A page that loaded before hydration fired its load event to nobody; read its state instead.
                    ref={(el) => {
                      const doc = el?.contentDocument;
                      if (doc && doc.readyState === "complete" && doc.URL !== "about:blank") markLoaded(slug);
                    }}
                    onLoad={() => markLoaded(slug)}
                    // Transparent until it has loaded: the still stays on screen instead of a blank or
                    // half-drawn page. opacity, not visibility, so the browser doesn't throttle its drawing.
                    className={cx("size-full border-0", !loaded.has(slug) && "opacity-0")}
                  />
                </ScreenFrame>
              )}
            </div>
          </div>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
