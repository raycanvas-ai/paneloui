"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  RiArrowGoBackLine,
  RiArrowUpLine,
  RiCheckLine,
  RiClaudeFill,
  RiComputerLine,
  RiFileTextLine,
  RiFolder3Line,
  RiGitBranchLine,
  RiGitPullRequestLine,
  RiHand,
  RiLoader4Line,
  RiCursorFill,
  RiSearchLine,
  RiSmartphoneLine,
  RiSparkling2Fill,
  RiTabletLine,
} from "@remixicon/react";

import { Logo } from "@/components/foundations/brand/logo";
import { cx } from "@/utils/cx";

// Panelo Studio, played live in markup (not a video): a scripted cursor recolours a button, rounds it, rewrites a
// heading, then asks the agent for a chart and commits. Drawn at a fixed 1100×660 and scaled to fit, in the site's
// tokens so it themes. Decorative (aria-hidden; the section says it all in text). It runs only while on screen, and
// reduced motion gets the finished state, still.

const W = 1100;
const H = 660;
const BLUE = "var(--color-site-pro-icon)";
const PROMPT = "Add a revenue chart under the stats";
const STEPS = ["Read overview.tsx", "Reused the Analytics revenue chart", "Edited overview.tsx"];
const BARS = [42, 58, 50, 66, 54, 72, 61, 78, 70, 86, 74, 94];
const TOKENS = [
  ["tone-blue-bg", "#E5EEFF"],
  ["tone-blue-border", "#D6E5FF"],
  ["tone-blue-fg", "#183C81"],
  ["tone-blue-solid", "#407FF2"],
] as const;

type State = {
  cursor: { x: number; y: number; ms: number; down: boolean };
  selected: null | "button" | "heading";
  tab: "style" | "agent";
  popover: boolean;
  hoverToken: number;
  query: string;
  blue: boolean;
  radius: number;
  heading: string;
  draft: string;
  run: "idle" | "running" | "done";
  steps: number;
  chart: boolean;
  commit: "closed" | "open" | "done";
};

const START: State = {
  cursor: { x: 1060, y: 640, ms: 0, down: false },
  selected: null,
  tab: "style",
  popover: false,
  hoverToken: -1,
  query: "",
  blue: false,
  radius: 8,
  heading: "Welcome back, Nadia",
  draft: "",
  run: "idle",
  steps: 0,
  chart: false,
  commit: "closed",
};

const END: State = { ...START, cursor: { x: 1060, y: 640, ms: 0, down: false }, tab: "agent", blue: true, radius: 18, heading: "Good morning, Nadia", run: "done", steps: STEPS.length, chart: true, commit: "done" };

export function StudioDemo() {
  const outer = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [s, setS] = useState<State>(START);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setS(END);
      return;
    }
    let token = 0;
    const play = async (mine: number) => {
      const alive = () => token === mine;
      // Never resolves once this run is stopped, so a stale script ends here instead of looking for targets that
      // were never drawn (its `set` calls no longer land).
      const wait = (ms: number) => new Promise<void>((r) => setTimeout(() => alive() && r(), ms));
      const set = (patch: Partial<State> | ((p: State) => Partial<State>)) => alive() && setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));
      // Where a target is, in frame coordinates: measured, so the cursor lands on whatever is drawn there.
      const at = (t: string, dx = 0.5, dy = 0.5) => {
        const f = frame.current!.getBoundingClientRect();
        const r = frame.current!.querySelector(`[data-t="${t}"]`)!.getBoundingClientRect();
        const k = f.width / W;
        return { x: (r.left - f.left + r.width * dx) / k, y: (r.top - f.top + r.height * dy) / k };
      };
      const move = async (t: string, ms = 650, dx?: number, dy?: number) => {
        const p = at(t, dx, dy);
        set({ cursor: { ...p, ms, down: false } });
        await wait(ms + 60);
      };
      const press = async () => {
        set((p) => ({ cursor: { ...p.cursor, ms: 0, down: true } }));
        await wait(120);
        set((p) => ({ cursor: { ...p.cursor, down: false } }));
      };
      const type = async (key: "query" | "heading" | "draft", text: string, ms = 55) => {
        for (let i = 1; i <= text.length && alive(); i++) {
          set({ [key]: text.slice(0, i) } as Partial<State>);
          await wait(ms);
        }
      };

      while (alive()) {
        setS(START);
        await wait(900);
        await move("button", 900);
        await press();
        set({ selected: "button", tab: "style" });
        await wait(700);
        await move("fill");
        await press();
        set({ popover: true });
        await wait(400);
        await move("search", 450);
        await type("query", "blue", 110);
        await wait(250);
        await move("token-3", 450);
        set({ hoverToken: 3 });
        await wait(250);
        await press();
        set({ blue: true, popover: false, hoverToken: -1 });
        await wait(600);
        await move("slider", 600, 0.28);
        set((p) => ({ cursor: { ...p.cursor, down: true } }));
        for (let r = 9; r <= 18 && alive(); r++) {
          const p = at("slider", 0.28 + (r - 8) * 0.03);
          set((q) => ({ radius: r, cursor: { ...p, ms: 40, down: q.cursor.down } }));
          await wait(45);
        }
        set((p) => ({ cursor: { ...p.cursor, down: false } }));
        await wait(600);
        await move("heading", 700, 0.3);
        await press();
        set({ selected: "heading" });
        await wait(350);
        await press();
        set({ heading: "" });
        await type("heading", "Good morning, Nadia", 60);
        await wait(700);
        await move("tab-agent", 700);
        await press();
        set({ tab: "agent", selected: null });
        await wait(400);
        await move("composer", 600, 0.3);
        await press();
        await type("draft", PROMPT, 40);
        await wait(300);
        await move("send", 500);
        await press();
        set({ run: "running", draft: "" });
        for (let i = 1; i <= STEPS.length && alive(); i++) {
          await wait(1000);
          set({ steps: i });
        }
        set({ chart: true });
        await wait(900);
        set({ run: "done" });
        await wait(900);
        await move("commit", 800);
        await press();
        set({ commit: "open" });
        await wait(800);
        await move("commit-go", 600);
        await press();
        await wait(500);
        set({ commit: "done" });
        set({ cursor: { x: 1060, y: 640, ms: 900, down: false } });
        await wait(3600);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      token++;
      if (e.isIntersecting) play(token);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => (token++, io.disconnect());
  }, []);

  return (
    <div ref={outer} aria-hidden className="pointer-events-none relative mt-10 select-none" style={{ height: H * scale }}>
      <div ref={frame} className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <Studio s={s} />
        <Cursor {...s.cursor} />
      </div>
    </div>
  );
}

function Cursor({ x, y, ms, down }: State["cursor"]) {
  return (
    <div className="absolute top-0 left-0 z-50" style={{ transform: `translate(${x - 3}px, ${y - 3}px)`, transition: `transform ${ms}ms cubic-bezier(0.65,0,0.35,1)` }}>
      <svg width="22" height="22" viewBox="0 0 24 24" className="block origin-[3px_3px] transition-[scale] duration-100" style={{ scale: down ? 0.82 : 1 }}>
        <path d="M3.5 2.8 19.6 10.1 12.2 12.1 9.4 19.4Z" fill="#6E56F7" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
      <span className="absolute top-[19px] left-[16px] rounded-[6px] bg-[#6E56F7] px-1.5 pt-[2px] pb-[3px] text-[11px] leading-none font-semibold text-white ring-[1.5px] ring-white">You</span>
    </div>
  );
}

const PANEL = "rounded-[16px] bg-site-surface ring-1 ring-site-hairline";
const FIELD = "flex h-7 items-center gap-2 rounded-md bg-site-pill px-2 text-[12px] text-site-ink";
const LABEL = "text-[11.5px] font-medium text-site-faint";

function Seg({ items, active, t }: { items: string[]; active: number; t?: string[] }) {
  return (
    <div className="flex rounded-lg bg-site-pill p-0.5">
      {items.map((label, i) => (
        <span key={label} data-t={t?.[i]} className={cx("flex h-6 flex-1 items-center justify-center rounded-md text-[12px]", i === active ? "bg-site-surface font-medium text-site-ink shadow-site-raised dark:bg-white/[0.13]" : "text-site-muted")}>
          {label}
        </span>
      ))}
    </div>
  );
}

function Studio({ s }: { s: State }) {
  const files = s.run === "done" && s.commit !== "done" ? 2 : 0;
  return (
    <div className="flex size-full flex-col overflow-hidden rounded-[20px] bg-site-preview p-2 ring-1 ring-site-hairline">
      {/* Top bar */}
      <div className="flex h-10 shrink-0 items-center gap-2 px-2">
        <span className="grid size-[20px] place-items-center rounded-[6px] bg-site-ink">
          <Logo size={11} className="text-site-page" />
        </span>
        <span className="text-[13px] font-medium text-site-ink">Panelo Studio</span>
        <div className="ms-auto flex items-center rounded-lg bg-site-surface text-[12px] text-site-ink ring-1 ring-site-hairline">
          <span className="flex h-7 items-center gap-1.5 px-2.5">
            <RiFolder3Line className="size-3.5 text-site-muted" />
            lowtide-crm
          </span>
          <span className="flex h-7 items-center gap-1.5 border-s border-site-hairline px-2.5">
            <RiGitBranchLine className="size-3.5 text-site-muted" />
            main
          </span>
        </div>
        <span data-t="commit" className={cx("flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-white transition-opacity duration-200", files ? "opacity-100" : "opacity-45")} style={{ background: BLUE }}>
          <RiGitPullRequestLine className="size-3.5" />
          Commit
          {files ? <span className="rounded-full bg-white/25 px-1.5 text-[11px] leading-4 tabular-nums">{files}</span> : null}
        </span>
      </div>

      <div className="relative grid min-h-0 flex-1 grid-cols-[216px_1fr_300px] gap-2">
        <Left s={s} />
        <Canvas s={s} />
        <Right s={s} />
        {s.commit === "open" ? <CommitPopover /> : null}
        {s.commit === "done" ? (
          <div className="absolute top-2 right-2 z-30 flex w-[292px] items-center gap-2.5 rounded-xl bg-site-surface px-3 py-2.5 text-[12.5px] text-site-ink shadow-site-raised ring-1 ring-site-hairline">
            <span className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white">
              <RiCheckLine className="size-3.5" />
            </span>
            Committed <span className="font-mono text-[12px] text-site-muted">4d44fb3</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Left({ s }: { s: State }) {
  const layers: [string, number, boolean?][] = [
    ["Overview", 0],
    ["Header", 1],
    ["Heading", 2, s.selected === "heading"],
    ["NewDealButton", 2, s.selected === "button"],
    ["StatCards", 1],
    ...(s.chart ? ([["RevenueChart", 1]] as [string, number][]) : []),
    ["Agenda", 1],
  ];
  return (
    <div className={cx(PANEL, "flex min-w-0 flex-col gap-3 p-2.5")}>
      <div className="flex items-center gap-2 px-1">
        <span className="grid size-8 place-items-center rounded-lg bg-site-pill text-[11px] font-semibold text-site-muted">LC</span>
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium text-site-ink">lowtide-crm <span className="font-normal text-site-faint">Next.js</span></p>
          <p className="text-[11.5px] text-site-muted">
            main {s.run === "done" && s.commit !== "done" ? <span className="text-emerald-600 dark:text-emerald-400">+24 −2</span> : null}
          </p>
        </div>
      </div>
      <Seg items={["Pages", "Library"]} active={0} />
      <ul className="flex flex-col text-[12.5px] text-site-muted">
        {["home", "overview", "deals", "contacts", "inbox"].map((r) => (
          <li key={r} className={cx("flex h-7 items-center gap-2 rounded-md px-2", r === "overview" && "bg-site-pill font-medium text-site-ink")}>
            <RiFileTextLine className="size-3.5 text-site-faint" />
            {r}
            <span className="ms-auto text-[11px] text-site-faint">.tsx</span>
          </li>
        ))}
      </ul>
      <div className="border-t border-site-hairline pt-3">
        <p className={cx(LABEL, "px-2")}>Layers</p>
        <ul className="mt-1 flex flex-col text-[12.5px] text-site-muted">
          {layers.map(([name, depth, on]) => (
            <li key={name} style={{ paddingInlineStart: 8 + depth * 12 }} className={cx("flex h-7 items-center rounded-md pe-2", on && "bg-site-pro-icon/12 font-medium text-site-pro-icon", name === "RevenueChart" && "arrive")}>
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Canvas({ s }: { s: State }) {
  const generating = s.run === "running";
  return (
    <div className="relative flex min-w-0 flex-col items-center overflow-hidden">
      <p className={cx("mt-3 mb-2 flex h-5 items-center gap-1.5 text-[12px]", generating ? "font-medium text-site-pro-icon" : "text-site-faint")}>
        {generating ? <RiSparkling2Fill className="size-3.5 animate-pulse" /> : <RiFileTextLine className="size-3.5" />}
        {generating ? `Generating: ${STEPS[Math.min(s.steps, STEPS.length - 1)].toLowerCase()}` : "overview  /overview"}
      </p>
      <div className={cx("relative w-[520px] overflow-hidden rounded-[10px] bg-site-surface transition-shadow duration-300", generating ? "shadow-[0_0_0_1.5px_var(--color-site-pro-icon)]" : "shadow-site-raised ring-1 ring-site-hairline")}>
        <App s={s} />
      </div>
      {/* Canvas tools */}
      <div className={cx(PANEL, "absolute bottom-3 flex items-center gap-1 p-1 shadow-site-raised")}>
        <span className="grid size-7 place-items-center rounded-md text-white" style={{ background: BLUE }}>
          <RiCursorFill className="size-3.5" />
        </span>
        <span className="grid size-7 place-items-center text-site-muted">
          <RiHand className="size-3.5" />
        </span>
        <span className="mx-1 h-4 w-px bg-site-hairline" />
        <span className="grid size-7 place-items-center rounded-md bg-site-pill text-site-ink">
          <RiComputerLine className="size-3.5" />
        </span>
        <span className="grid size-7 place-items-center text-site-muted">
          <RiTabletLine className="size-3.5" />
        </span>
        <span className="grid size-7 place-items-center text-site-muted">
          <RiSmartphoneLine className="size-3.5" />
        </span>
        <span className="mx-1 h-4 w-px bg-site-hairline" />
        <span className="px-1.5 text-[12px] text-site-ink tabular-nums">100%</span>
      </div>
    </div>
  );
}

function Pick({ label, size, children }: { label: string; size: string; children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <span className="pointer-events-none absolute -inset-[3px] rounded-[4px] ring-[1.5px] ring-site-pro-icon" />
      <span className="absolute -top-[21px] -left-[3px] rounded-[4px] px-1.5 text-[10.5px] leading-[17px] font-medium text-white" style={{ background: BLUE }}>
        {label}
      </span>
      <span className="absolute -bottom-[21px] left-1/2 -translate-x-1/2 rounded-[4px] px-1.5 text-[10.5px] leading-[17px] whitespace-nowrap text-white tabular-nums" style={{ background: BLUE }}>
        {size}
      </span>
    </div>
  );
}

/** The user's app on the canvas: a small CRM overview. */
function App({ s }: { s: State }) {
  const button = (
    <span
      data-t="button"
      className="flex h-8 items-center gap-1.5 px-3 text-[12px] font-medium transition-[background-color,border-radius,color] duration-300"
      style={{ borderRadius: s.radius, background: s.blue ? "#407FF2" : "var(--color-site-ink)", color: s.blue ? "#fff" : "var(--color-site-page)" }}
    >
      + New deal
    </span>
  );
  const heading = (
    <p data-t="heading" className="text-[19px] leading-7 font-semibold tracking-[-0.01em] text-site-ink">
      {s.heading}
      {s.selected === "heading" && s.heading !== "Good morning, Nadia" ? <span className="ms-px inline-block h-5 w-px translate-y-1 animate-pulse bg-site-ink" /> : null}
    </p>
  );
  return (
    <div className="flex h-[476px]">
      <div className="flex w-[118px] shrink-0 flex-col gap-1 border-e border-site-hairline p-2.5 text-[11.5px] text-site-muted">
        <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-site-ink">
          <span className="size-4 rounded-[5px] bg-orange-500" />
          Lowtide
        </p>
        {["Overview", "Deals", "Contacts", "Inbox", "Reports"].map((n, i) => (
          <p key={n} className={cx("rounded-md px-1.5 py-1", i === 0 && "bg-site-pill font-medium text-site-ink")}>
            {n}
          </p>
        ))}
      </div>
      <div className="min-w-0 flex-1 px-4 pt-7 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            {s.selected === "heading" ? <Pick label="Heading" size="214 × 28">{heading}</Pick> : heading}
            <p className="mt-0.5 text-[11.5px] text-site-muted">Five deals moved this week.</p>
          </div>
          {s.selected === "button" ? <Pick label="Button" size={`${s.radius}px radius`}>{button}</Pick> : button}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["Pipeline", "$184,200", "+12%"],
            ["Won", "$54,000", "+8%"],
            ["Open deals", "37", "+5"],
          ].map(([k, v, d]) => (
            <div key={k} className="rounded-lg p-2.5 ring-1 ring-site-hairline">
              <p className="text-[10.5px] text-site-muted">{k}</p>
              <p className="mt-0.5 text-[15px] font-semibold text-site-ink tabular-nums">{v}</p>
              <p className="text-[10.5px] text-emerald-600 tabular-nums dark:text-emerald-400">{d}</p>
            </div>
          ))}
        </div>
        {s.chart ? (
          <div className="arrive mt-2 rounded-lg p-2.5 ring-1 ring-site-hairline">
            <p className="text-[10.5px] text-site-muted">Revenue</p>
            <div className="mt-2 flex h-[86px] items-end gap-1.5">
              {BARS.map((h, i) => (
                <span key={i} className="grow-bar flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: i === BARS.length - 1 ? "#407FF2" : "color-mix(in oklab, #407FF2 32%, transparent)", animationDelay: `${i * 40}ms` } as CSSProperties} />
              ))}
            </div>
          </div>
        ) : null}
        <div className="mt-3">
          <p className="text-[11.5px] font-medium text-site-ink">Today</p>
          {["Q4 pipeline review", "Onboarding call with Acme", "Contract renewal: Globex", "Weekly sales sync"].map((t, i) => (
            <p key={t} className="flex h-7 items-center gap-2 border-b border-site-hairline text-[11.5px] text-site-muted last:border-0">
              <span className="w-[74px] shrink-0 text-site-faint tabular-nums">{["10:00", "13:30", "15:00", "16:00"][i]}</span>
              {t}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Right({ s }: { s: State }) {
  return (
    <div className={cx(PANEL, "relative flex min-w-0 flex-col gap-3 p-2.5")}>
      <Seg items={["Style", "Agent"]} active={s.tab === "style" ? 0 : 1} t={["tab-style", "tab-agent"]} />
      {s.tab === "style" ? <Style s={s} /> : <Agent s={s} />}
    </div>
  );
}

function Style({ s }: { s: State }) {
  if (!s.selected)
    return (
      <div className="px-1 pt-2">
        <p className="text-[13px] font-medium text-site-ink">Select anything</p>
        <p className="mt-1 text-[12px] text-site-muted">Click an element on the canvas to style it, or ask the agent.</p>
      </div>
    );
  const isButton = s.selected === "button";
  return (
    <div className="flex flex-col gap-3 px-1">
      <div>
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-site-ink">
          {isButton ? "Button" : "Heading"} <span className="rounded bg-site-pill px-1 font-mono text-[11px] font-normal text-site-muted">{isButton ? "<button>" : "<h1>"}</span>
        </p>
        <p className="mt-0.5 truncate text-[11.5px] text-site-faint">Overview › Header › {isButton ? "NewDealButton" : "Heading"}</p>
      </div>
      {isButton ? (
        <>
          <div className="flex flex-col gap-1.5">
            <p className={LABEL}>Component</p>
            <div className="grid grid-cols-[64px_1fr] items-center gap-y-1.5 text-[12px]">
              <span className="text-site-muted">Variant</span>
              <span className={FIELD}>Primary</span>
              <span className="text-site-muted">Size</span>
              <span className={FIELD}>Medium</span>
            </div>
          </div>
          <div className="relative flex flex-col gap-1.5">
            <p className={LABEL}>Fill</p>
            <span data-t="fill" className={cx(FIELD, s.popover && "ring-1 ring-site-pro-icon")}>
              <span className="size-3.5 rounded-[4px] ring-1 ring-black/10" style={{ background: s.blue ? "#407FF2" : "var(--color-site-ink)" }} />
              {s.blue ? "tone-blue-solid" : "foreground"}
              <span className="ms-auto text-site-faint">100%</span>
            </span>
            {s.popover ? <Tokens s={s} /> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <p className={LABEL}>Corners</p>
            <div className="flex items-center gap-2">
              <span data-t="slider" className="relative h-1 flex-1 rounded-full bg-site-pill">
                <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(s.radius / 30) * 100}%`, background: BLUE }} />
                <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow ring-1 ring-black/10" style={{ left: `${(s.radius / 30) * 100}%` }} />
              </span>
              <span className={cx(FIELD, "w-16 tabular-nums")}>{s.radius}px</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <p className={LABEL}>Content</p>
            <span className={FIELD}>{s.heading || " "}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className={LABEL}>Typography</p>
            <div className="grid grid-cols-2 gap-1.5">
              <span className={FIELD}>Size 19px</span>
              <span className={FIELD}>Weight 600</span>
            </div>
          </div>
        </>
      )}
      <div className="mt-auto" />
      {s.blue ? (
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-2 border-t border-site-hairline pt-2.5">
          <span className="text-[11.5px] text-site-muted">{s.heading.startsWith("Good") ? 3 : s.radius > 8 ? 2 : 1} live changes</span>
          <span className="ms-auto flex h-7 items-center rounded-lg px-3 text-[12px] font-medium text-white" style={{ background: BLUE }}>
            Apply to code
          </span>
        </div>
      ) : null}
    </div>
  );
}

function Tokens({ s }: { s: State }) {
  return (
    <div className="absolute top-[52px] right-0 left-0 z-20 rounded-xl bg-site-surface p-1.5 shadow-site-raised ring-1 ring-site-hairline">
      <span data-t="search" className="flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] text-site-ink ring-1 ring-site-hairline">
        <RiSearchLine className="size-3.5 text-site-faint" />
        {s.query || <span className="text-site-faint">Find a token</span>}
      </span>
      <div className="mt-1 flex flex-col">
        {(s.query.length >= 2 ? TOKENS : [...TOKENS.slice(0, 1), ["foreground", "#0A0A0A"] as const, ["background", "#F9FAFB"] as const]).map(([name, hex], i) => (
          <span key={name} data-t={`token-${i}`} className={cx("flex h-7 items-center gap-2 rounded-md px-2 text-[12px] text-site-ink", s.hoverToken === i && "bg-site-pill")}>
            <span className="size-3.5 rounded-[4px] ring-1 ring-black/10" style={{ background: hex }} />
            {name}
            <span className="ms-auto font-mono text-[10.5px] text-site-faint">{hex.slice(1)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Agent({ s }: { s: State }) {
  const asked = s.run !== "idle";
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-1">
      {asked ? (
        <>
          <p className="ms-8 self-end rounded-2xl bg-site-pill px-3 py-2 text-[12.5px] text-site-ink">{PROMPT}</p>
          <ul className="flex flex-col gap-2 text-[12px] text-site-muted">
            {STEPS.map((step, i) =>
              i < s.steps || s.run === "done" ? (
                <li key={step} className="arrive flex items-center gap-2">
                  <span className="grid size-4 place-items-center rounded-full bg-site-ink text-site-page">
                    <RiCheckLine className="size-3" />
                  </span>
                  {step}
                </li>
              ) : i === s.steps ? (
                <li key={step} className="flex items-center gap-2 text-site-ink">
                  <RiLoader4Line className="size-4 animate-spin text-site-pro-icon" />
                  {step}…
                </li>
              ) : null,
            )}
          </ul>
          {s.run === "done" ? (
            <div className="arrive flex flex-col gap-2">
              <p className="text-[12.5px] leading-[1.5] text-pretty text-site-ink">Added the revenue chart under the stat cards, reusing the Analytics chart so the numbers match.</p>
              <p className="flex items-center gap-2 text-[11.5px] text-site-faint">
                Claude Code · 2 files changed
                <span className="ms-auto flex items-center gap-1 text-site-ink">
                  <RiArrowGoBackLine className="size-3" />
                  Undo
                </span>
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <div className="pt-2">
          <p className="text-[13px] font-medium text-site-ink">What should change?</p>
          <p className="mt-1 text-[12px] text-site-muted">Ask about the whole page, or select something first.</p>
        </div>
      )}
      <div data-t="composer" className="mt-auto rounded-xl p-2.5 ring-1 ring-site-hairline">
        <p className="min-h-[34px] text-[12.5px] text-site-ink">{s.draft || <span className="text-site-faint">Hi, what do you need today?</span>}</p>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-site-muted">
          <RiClaudeFill className="size-3.5 text-[#D97757]" />
          Claude Code
          <span data-t="send" className={cx("ms-auto grid size-6 place-items-center rounded-full", s.draft ? "bg-site-ink text-site-page" : "bg-site-pill text-site-faint")}>
            <RiArrowUpLine className="size-3.5" />
          </span>
        </p>
      </div>
    </div>
  );
}

function CommitPopover() {
  return (
    <div className="absolute top-0 right-2 z-30 w-[292px] rounded-xl bg-site-surface p-3 shadow-site-raised ring-1 ring-site-hairline">
      <p className="flex items-baseline justify-between text-[12.5px] font-medium text-site-ink">
        Commit changes <span className="text-[11.5px] font-normal text-site-muted tabular-nums">2 files <span className="text-emerald-600 dark:text-emerald-400">+24</span> <span className="text-rose-600 dark:text-rose-400">−2</span></span>
      </p>
      <p className="mt-2 rounded-lg bg-site-pill px-2.5 py-2 text-[12px] text-site-ink">{PROMPT}</p>
      <span data-t="commit-go" className="mt-2 flex h-8 items-center justify-center rounded-lg text-[12.5px] font-medium text-white" style={{ background: BLUE }}>
        Commit
      </span>
    </div>
  );
}
