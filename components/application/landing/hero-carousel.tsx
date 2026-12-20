"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";

import { FOCUS } from "@/components/application/site/layout-classes";
import { cx } from "@/utils/cx";

// Pictures of whole pages, not live ones: nine live pages in a hero would cost seconds.
// Shot at 1440×900 from /preview/<slug> in both themes, exported at 720 and 1440 wide into public/hero.
const PAGES = [
  { slug: "dashboard-pages-20", name: "Bookkeeping Overview", pro: true },
  { slug: "dashboard-pages-12", name: "Marketing Analytics", pro: true },
  { slug: "calendars-4", name: "Appointment Calendar", pro: false },
  { slug: "dashboard-pages-17", name: "CRM Company Page", pro: false },
  { slug: "dashboard-pages-21", name: "Stock Research", pro: true },
  { slug: "dashboard-pages-13", name: "Home Care Schedule", pro: false },
  { slug: "dashboard-pages-18", name: "AI Agent Chat", pro: true },
  { slug: "tables-3", name: "Audit Log", pro: false },
  { slug: "dashboard-pages-16", name: "My Week", pro: false },
] as const;

const N = PAGES.length;
const START = 4;
const DWELL_MS = 3600;

// The front card's width. Everything else (stage height, per-card perspective, drag distance)
// follows it, so the arc keeps its shape from a phone to a wide screen.
const CARD = "min(640px, 80vw)";
const SIZES = "(min-width: 800px) 640px, 80vw";

// By distance from the front card (0…4): centre shift in card widths, scale, and turn. Each side
// card turns its OUTER edge toward the viewer, so its top and bottom edges slant down toward the
// middle and the row reads as a wall bending round you. The neighbours stay mostly in view; each
// card further out tucks further behind the one before it.
const X = [0, 0.59, 0.9, 1.11, 1.26];
const SCALE = [1, 0.88, 0.8, 0.74, 0.69];
const TURN = [0, 16, 22, 28, 32];

// Auto turns move something already on screen (ease-in-out, unhurried); a click, key or flick
// answers the hand (ease-out, quicker).
const AUTO = "900ms cubic-bezier(0.77,0,0.175,1)";
const USER = "600ms cubic-bezier(0.23,1,0.32,1)";

const src = (slug: string, theme: "light" | "dark", w: number) => `/hero/${slug}-${theme}-${w}.webp`;
const srcSet = (slug: string, theme: "light" | "dark") => [720, 1440].map((w) => `${src(slug, theme, w)} ${w}w`).join(", ");

/** Linear read of a per-distance table at a fractional distance, so a drag moves every card smoothly. */
const at = (table: readonly number[], a: number) => {
  const i = Math.min(Math.floor(a), table.length - 2);
  const t = Math.min(a - i, 1);
  return table[i] + (table[i + 1] - table[i]) * t;
};

/** Signed distance of card i from the position, the short way round the ring. */
const offset = (i: number, pos: number) => {
  const d = (((i - pos) % N) + N) % N;
  return d > N / 2 ? d - N : d;
};

type Motion = "auto" | "user" | "drag";

/** The hero's pages on a coverflow. The front card opens its page; a side card, a key or a drag brings another to the front. */
export function HeroCarousel() {
  const [pos, setPos] = useState(START);
  const [motion, setMotion] = useState<Motion>("user");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [seen, setSeen] = useState(false);
  const [still, setStill] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; from: number; at: number; last: number; v: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);

  const go = (to: number, how: Motion = "user") => {
    setMotion(how);
    setPos(to);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(mq.matches);
    read();
    mq.addEventListener("change", read);
    // Only turns while it's on screen, so nobody scrolls down to a carousel already mid-way.
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    if (stage.current) io.observe(stage.current);
    return () => {
      mq.removeEventListener("change", read);
      io.disconnect();
    };
  }, []);

  // One timer per resting position: any move (auto or by hand) restarts the dwell.
  useEffect(() => {
    if (still || !seen || hovered || focused || motion === "drag") return;
    const id = window.setTimeout(() => !document.hidden && go(Math.round(pos) + 1, "auto"), DWELL_MS);
    return () => window.clearTimeout(id);
  }, [pos, still, seen, hovered, focused, motion]);

  const front = ((Math.round(pos) % N) + N) % N;
  const transition = still || motion === "drag" ? "none" : `transform ${motion === "auto" ? AUTO : USER}, opacity ${motion === "auto" ? AUTO : USER}`;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Panelo pages"
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        go(Math.round(pos) + (e.key === "ArrowRight" ? 1 : -1));
      }}
      className="mt-6 sm:mt-8"
    >
      <div
        ref={stage}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          // A drag that ended off the cards fires no click, so its swallow must not outlive it.
          swallowClick.current = false;
          drag.current = { x: e.clientX, from: pos, at: e.timeStamp, last: pos, v: 0, moved: false };
        }}
        onPointerMove={(e) => {
          const g = drag.current;
          if (!g) return;
          const dx = e.clientX - g.x;
          if (!g.moved) {
            // A few pixels of slack, so a press that wobbles is still a click.
            if (Math.abs(dx) < 6) return;
            g.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setMotion("drag");
          }
          // One card per ~half a card width dragged: the row tracks the finger, it doesn't race it.
          const next = g.from - dx / ((card.current?.offsetWidth ?? 640) * 0.55);
          const dt = Math.max(e.timeStamp - g.at, 1);
          g.v = (next - g.last) / dt;
          g.last = next;
          g.at = e.timeStamp;
          setPos(next);
        }}
        onPointerUp={() => {
          const g = drag.current;
          drag.current = null;
          if (!g?.moved) return;
          swallowClick.current = true;
          // A flick carries on a little; never more than three cards from where the drag began.
          const flung = Math.round(g.last + g.v * 220);
          go(Math.max(Math.round(g.from) - 3, Math.min(Math.round(g.from) + 3, flung)));
        }}
        onPointerCancel={() => {
          const g = drag.current;
          drag.current = null;
          if (g?.moved) go(Math.round(g.last));
        }}
        onClickCapture={(e) => {
          if (!swallowClick.current) return;
          swallowClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        onDragStart={(e) => e.preventDefault()}
        style={{ height: `calc(${CARD} * 0.625 + 64px)` }}
        className="relative mx-auto max-w-[1920px] touch-pan-y overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      >
        {PAGES.map((p, i) => {
          const d = offset(i, pos);
          const a = Math.abs(d);
          const k = Math.min(a, 4);
          const side = Math.sign(d);
          const isFront = i === front;
          const isNear = !isFront && a < 1.5;
          const style: CSSProperties = {
            width: CARD,
            zIndex: 100 - Math.round(a * 10),
            // Slots past the third fade out, so a card wrapping round the ring is never seen crossing.
            opacity: Math.max(0, Math.min(1, 4 - a)),
            transform: `translateX(calc(-50% + ${side * at(X, k) * 100}%)) scale(${at(SCALE, k)}) perspective(calc(${CARD} * 2.2)) rotateY(${-side * at(TURN, k)}deg)`,
            transition,
          };
          const img = "block aspect-[16/10] h-auto w-full rounded-lg bg-site-preview sm:rounded-[10px]";
          return (
            <div
              key={p.slug}
              ref={i === START ? card : undefined}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${N}: ${p.name}`}
              aria-hidden={!isFront && !isNear}
              style={style}
              className="group absolute top-6 left-1/2 [backface-visibility:hidden]"
            >
              {/* The press dips the whole card a touch, on its own layer so it never fights the coverflow transform. */}
              <div className="relative rounded-xl bg-site-surface p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-20px_rgb(0_0_0/0.22)] ring-1 ring-site-hairline transition-[scale] duration-150 ease-out group-active:scale-[0.985] motion-reduce:transition-none sm:rounded-2xl sm:p-1.5 dark:shadow-[0_24px_48px_-20px_rgb(0_0_0/0.7)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebPs with their own srcset */}
                <img
                  src={src(p.slug, "light", 1440)}
                  srcSet={srcSet(p.slug, "light")}
                  sizes={SIZES}
                  width={1440}
                  height={900}
                  alt=""
                  draggable={false}
                  decoding="async"
                  fetchPriority={i === START ? "high" : undefined}
                  loading={i === START ? undefined : "lazy"}
                  className={cx(img, "dark:hidden")}
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebPs with their own srcset */}
                <img
                  src={src(p.slug, "dark", 1440)}
                  srcSet={srcSet(p.slug, "dark")}
                  sizes={SIZES}
                  width={1440}
                  height={900}
                  alt=""
                  draggable={false}
                  decoding="async"
                  loading="lazy"
                  className={cx(img, "hidden dark:block")}
                />
                {/* Depth: cards past the neighbours sink toward the page colour, in either theme. */}
                <div aria-hidden style={{ opacity: Math.min(0.5, Math.max(0, (a - 1) * 0.18)), transition }} className="pointer-events-none absolute inset-0 rounded-[inherit] bg-site-page" />
              </div>
              {/* The hit target swaps (link in front, button at the sides) without remounting the moving card. */}
              {isFront ? (
                <Link href={`/components/${p.slug}`} aria-label={`${p.name}, a ${p.pro ? "Pro" : "free"} Panelo page`} draggable={false} className={cx("absolute inset-0 rounded-xl sm:rounded-2xl", FOCUS)} />
              ) : (
                <button
                  type="button"
                  tabIndex={isNear ? 0 : -1}
                  aria-label={`Show ${p.name}`}
                  onClick={() => go(Math.round(pos) + Math.round(d))}
                  className={cx("absolute inset-0 cursor-pointer rounded-xl sm:rounded-2xl", FOCUS)}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
