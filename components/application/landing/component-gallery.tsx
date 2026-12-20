import Link from "next/link";
import { RiArrowRightSLine } from "@remixicon/react";

import { ALL_ENTRIES, COMPONENT_SECTIONS, type Entry } from "@/components/application/docs/components-index";
import { FOCUS } from "@/components/application/site/layout-classes";
import { cx } from "@/utils/cx";

// Every tile is built the same way: a landscape backdrop drawn as big pixels, and the part on it,
// set in from the top-left and running off the tile's edge. A sidebar stands centred; a page
// starts at the corner and runs off right and bottom. Stills live in public/gallery, both themes:
// sidebars are their <aside> alone at 2x with clear corners, pages the top-left 1000×900 of a
// 1440-wide preview. Backdrops are 60×75 crops of public/carousel, scaled up unsmoothed.
// Bumped whenever the stills are re-shot, so no browser or CDN keeps an old crop.
const STILLS = 3;

type Kind = "sidebar" | "page";
type Row = { title: string; count: number; all: string; kind: Kind; slugs: string[] };

const entry = (slug: string) => ALL_ENTRIES.find((e) => e.href === `/components/${slug}`)!;
const shipped = (list: Entry[]) => list.filter((e) => e.status === "shipped").length;
const pageCount = shipped(ALL_ENTRIES.filter((e) => e.href.startsWith("/components/dashboard-pages-")));
const sectionCount = (id: string) => shipped(COMPONENT_SECTIONS.find((s) => s.id === id)?.entries ?? []);

const ROWS: Row[] = [
  { title: "Pages", count: pageCount, all: "/components", kind: "page", slugs: ["dashboard-pages-21", "dashboard-pages-20", "dashboard-pages-17"] },
  { title: "Sidebars", count: sectionCount("sidebars"), all: "/components#sidebars", kind: "sidebar", slugs: ["sidebars-1", "sidebars-2", "sidebars-4"] },
];

// One backdrop per tile, no two neighbours alike.
const BACKDROPS = ["valley", "lake", "peaks", "palms", "terraces", "sunrise", "lake", "valley", "forest", "peaks", "coast", "terraces"];

// Same frame for every part: set in from the top and left, and always running past the right and
// bottom edges. The box is oversized and the still fills it from its top-left corner (object-cover),
// so a short page or sidebar can never end inside the tile. A sidebar is drawn larger than a page.
const PART: Record<Kind, string> = {
  sidebar: "left-[16%] top-[9%] h-[110%] w-[88%] rounded-[16px]",
  page: "left-[9%] top-[9%] h-[110%] w-[160%] rounded-xl",
};

function Tile({ slug, kind, backdrop }: { slug: string; kind: Kind; backdrop: string }) {
  const e: Entry = entry(slug);
  const part = cx(
    "absolute max-w-none object-cover object-left-top shadow-[0_2px_6px_rgb(0_0_0/0.12),0_18px_48px_-16px_rgb(0_0_0/0.45)] ring-1 ring-black/5 select-none dark:ring-white/10",
    // A small lift on a real pointer's hover; nothing moves under reduced motion.
    "transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1.5",
    PART[kind],
  );
  return (
    <Link href={e.href} className={cx("group flex min-w-0 snap-start flex-col gap-3 rounded-2xl transition-[scale] duration-150 ease-out active:scale-[0.985] motion-reduce:transition-none", FOCUS)}>
      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-2xl bg-site-preview ring-1 ring-site-hairline">
        {/* eslint-disable-next-line @next/next/no-img-element -- a 60×75 backdrop, drawn as pixels */}
        <img src={`/gallery/bg-${backdrop}.png`} alt="" width={60} height={75} loading="lazy" className="absolute inset-0 size-full object-cover [image-rendering:pixelated]" />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized stills */}
        <img src={`/gallery/${slug}-light.webp?v=${STILLS}`} alt="" draggable={false} loading="lazy" decoding="async" className={cx(part, "dark:hidden")} />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized stills */}
        <img src={`/gallery/${slug}-dark.webp?v=${STILLS}`} alt="" draggable={false} loading="lazy" decoding="async" className={cx(part, "hidden dark:block")} />
      </div>
      <span className="truncate px-0.5 text-site-body-medium text-site-ink">{e.name}</span>
    </Link>
  );
}

/** Pages and the parts in them, a row per kind: three tiles and a way to all of them. */
export function ComponentGallery() {
  let n = 0;
  return (
    <div className="mt-14 flex flex-col gap-16">
      {ROWS.map((row) => (
        <div key={row.title}>
          <div className="flex items-end justify-between gap-4">
            <h3 className="text-site-title text-site-ink">
              {row.title} <span className="ms-1 text-site-muted tabular-nums">{row.count}</span>
            </h3>
            <Link
              href={row.all}
              className={cx(
                "inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full bg-site-surface ps-3.5 pe-2.5 text-site-body-medium text-site-ink ring-1 ring-site-hairline transition-[background-color,scale] duration-150 ease-out hover:bg-site-pill active:scale-[0.97] motion-reduce:transition-colors",
                FOCUS,
              )}
            >
              See all <span className="tabular-nums">{row.count}</span>
              <RiArrowRightSLine aria-hidden className="size-4" />
            </Link>
          </div>
          {/* Phones swipe the row (a tile and a peek of the next); from 640px it's three across. */}
          <div className="-mx-6 mt-5 grid auto-cols-[80%] grid-flow-col gap-4 overflow-x-auto scroll-px-6 px-6 pb-1 [scrollbar-width:none] snap-x snap-mandatory sm:mx-0 sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {row.slugs.map((slug) => (
              <Tile key={slug} slug={slug} kind={row.kind} backdrop={BACKDROPS[n++ % BACKDROPS.length]} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
