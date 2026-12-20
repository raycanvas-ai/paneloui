import type { CSSProperties, ReactNode } from "react";
import { RiCheckLine, RiClaudeFill, RiFileCodeLine, RiFolder3Line, RiMoonLine, RiOpenaiFill, RiSparkling2Line, RiSunLine, RiTerminalBoxFill } from "@remixicon/react";

import { LOOKS } from "@/components/application/docs/looks";
import { Logo } from "@/components/foundations/brand/logo";
import { cx } from "@/utils/cx";

// Five cards, each a drawing of one thing Panelo does and two lines on it. The drawings are
// plain markup in the site's tokens (crisp, themed, no stills), decorative only: aria-hidden,
// and every fact in them is in the caption too. They fade out toward the card's open edges, except
// over bars: a fading bar reads as a gradient, so the agent's window is cut at the bottom instead.

const PANE = "bg-site-surface ring-1 ring-site-hairline";
const SELECT = "ring-2 ring-site-pro-icon";
const CHIP = "rounded-[5px] bg-site-pro-icon px-1.5 py-px text-[11px] leading-4 font-medium text-white";

const fade = (to: "bottom" | "right" | "both"): CSSProperties => {
  const bottom = "linear-gradient(to bottom, black 84%, transparent)";
  const right = "linear-gradient(to right, black 82%, transparent)";
  return to === "both"
    ? { maskImage: `${bottom}, ${right}`, WebkitMaskImage: `${bottom}, ${right}`, maskComposite: "intersect", WebkitMaskComposite: "source-in" }
    : { maskImage: to === "right" ? right : bottom, WebkitMaskImage: to === "right" ? right : bottom };
};

function Card({ title, body, className, children }: { title: string; body: ReactNode; className?: string; children: ReactNode }) {
  return (
    <article className={cx("flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-site-preview ring-1 ring-site-hairline", className)}>
      <div aria-hidden className="pointer-events-none relative h-[280px] overflow-hidden select-none sm:h-[300px]">
        {children}
      </div>
      <div className="px-6 pt-1 pb-6">
        <h3 className="text-site-question text-site-ink">{title}</h3>
        <p className="mt-1 max-w-[60ch] text-site-body text-pretty text-site-muted">{body}</p>
      </div>
    </article>
  );
}

/* 1. The agent adds a page: the ask, its tool calls, and the part it placed, selected. */

const BARS = [38, 52, 44, 61, 48, 70, 57, 66, 74, 62, 81, 92];

function AgentDrawing() {
  return (
    <div style={fade("right")} className="absolute inset-0 ps-6 pt-6">
      <div className={cx(PANE, "flex h-[340px] w-[760px] rounded-2xl")}>
        <div className="hidden w-[250px] shrink-0 flex-col border-e border-site-hairline sm:flex">
          <div className="flex h-12 items-center gap-2 border-b border-site-hairline px-4 text-site-body-medium text-site-ink">
            <RiSparkling2Line className="size-4 text-site-pro-icon" />
            Assistant
          </div>
          <div className="flex flex-col gap-4 p-4">
            <p className="ms-6 rounded-2xl bg-site-pill px-3.5 py-2.5 text-site-body text-site-ink">Add a bookkeeping overview with its sidebar</p>
            <ul className="flex flex-col gap-2 text-[13px] text-site-muted">
              {["Searched the registry", "Read the page's style skill", "Added dashboard-pages-20"].map((step) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="grid size-4 place-items-center rounded-full bg-site-ink text-site-page">
                    <RiCheckLine className="size-3" />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-12 items-center gap-2 border-b border-site-hairline px-5 text-site-body">
            <span className="text-site-faint">Acme</span>
            <span className="text-site-faint">/</span>
            <span className="text-site-ink">Overview</span>
          </div>
          <div className="flex gap-4 p-5 pt-7">
            <div className={cx("relative w-[230px] shrink-0 rounded-xl bg-site-surface p-4 sm:w-[270px]", SELECT)}>
              <span className={cx(CHIP, "absolute -top-2.5 left-3")}>CashFlow</span>
              <p className="text-[13px] text-site-muted">Cash flow · 6 months</p>
              <p className="mt-1 text-[22px] leading-7 font-medium tracking-[-0.02em] text-site-ink tabular-nums">
                +$21,255<span className="text-site-faint">.00</span>
              </p>
              <div className="mt-4 flex h-[64px] items-end gap-1.5">
                {BARS.map((h, i) => (
                  <span key={i} style={{ height: `${h}%` }} className={cx("flex-1 rounded-[3px]", i === BARS.length - 1 ? "bg-site-ink" : "bg-site-hairline")} />
                ))}
              </div>
            </div>
            <div className="w-[230px] shrink-0 rounded-xl p-4 opacity-70 ring-1 ring-site-hairline">
              <p className="text-[13px] text-site-muted">Month-end close</p>
              <p className="mt-1 text-[22px] leading-7 font-medium tracking-[-0.02em] text-site-ink tabular-nums">86%</p>
              <div className="mt-4 flex gap-[3px]">
                {Array.from({ length: 34 }, (_, i) => (
                  <span key={i} className={cx("h-6 w-[3px] rounded-full", i < 29 ? "bg-site-ink" : "bg-site-hairline")} />
                ))}
              </div>
              <p className="mt-3 text-[13px] text-site-faint">6 of 7 accounts tied out</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Any MCP client: the clients on the rings around Panelo. */

// Marks as small paths: VS Code and Cursor have no Remix icon.
const VSCODE =
  "M23.15 2.587 18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z";
const CURSOR =
  "M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23";

const Mark = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path d={d} fill="currentColor" />
  </svg>
);

const CLIENTS: { left: string; top: string; node: ReactNode }[] = [
  { left: "28%", top: "26%", node: <RiClaudeFill className="size-5 text-[#d97757]" /> },
  { left: "74%", top: "22%", node: <RiOpenaiFill className="size-5 text-site-ink" /> },
  { left: "84%", top: "52%", node: <Mark d={CURSOR} className="size-[18px] text-site-ink" /> },
  { left: "15%", top: "56%", node: <Mark d={VSCODE} className="size-[18px] text-[#0a7acc]" /> },
  { left: "52%", top: "12%", node: <RiTerminalBoxFill className="size-5 text-site-ink" /> },
];

function McpDrawing() {
  return (
    <div style={fade("bottom")} className="absolute inset-0">
      {[560, 400, 240].map((size) => (
        <span key={size} style={{ width: size, height: size }} className="absolute top-[78%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-site-hairline" />
      ))}
      {CLIENTS.map((c) => (
        <span key={c.left + c.top} style={{ left: c.left, top: c.top }} className={cx(PANE, "absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-site-raised")}>
          {c.node}
        </span>
      ))}
      <span className="absolute top-[68%] left-1/2 grid size-[76px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-site-pro-icon shadow-[0_14px_36px_-10px_rgb(29_107_255/0.65)]">
        <Logo size={34} className="text-white" />
      </span>
    </div>
  );
}

/* 3. One command: the page's files, new in the tree, and its source. */

const TREE: { name: string; depth: number; file?: boolean; fresh?: boolean; open?: boolean }[] = [
  { name: "components", depth: 0 },
  { name: "panelo", depth: 1 },
  { name: "my-week", depth: 2 },
  { name: "index.tsx", depth: 3, file: true, fresh: true, open: true },
  { name: "sidebar.tsx", depth: 3, file: true, fresh: true },
  { name: "data.ts", depth: 3, file: true, fresh: true },
  { name: "ui", depth: 1 },
];

const CODE: ReactNode[] = [
  <>
    <K>import</K> {"{ Sidebar }"} <K>from</K> <S>&quot;./sidebar&quot;</S>
  </>,
  <>
    <K>import</K> {"{ week }"} <K>from</K> <S>&quot;./data&quot;</S>
  </>,
  "",
  <>
    <K>export default function</K> MyWeek() {"{"}
  </>,
  <>
    {"  "}
    <K>return</K> (
  </>,
  <>
    {"    "}&lt;div className=<S>&quot;flex h-dvh&quot;</S>&gt;
  </>,
  <>{"      "}&lt;Sidebar /&gt;</>,
  <>{"      "}&lt;Week data={"{week}"} /&gt;</>,
];

function K({ children }: { children: ReactNode }) {
  return <span className="text-site-pro-text">{children}</span>;
}
function S({ children }: { children: ReactNode }) {
  return <span className="text-site-muted">{children}</span>;
}

function FilesDrawing() {
  return (
    <div style={fade("both")} className="absolute inset-0 ps-6 pt-6">
      <div className={cx(PANE, "flex h-[320px] w-[600px] rounded-2xl")}>
        <ul className="flex w-[220px] shrink-0 flex-col gap-0.5 border-e border-site-hairline p-2.5 text-[13px]">
          {TREE.map((row) => (
            <li
              key={row.name}
              style={{ paddingInlineStart: 8 + row.depth * 12 }}
              className={cx("flex h-7 items-center gap-2 rounded-md pe-2", row.open ? "bg-site-pill text-site-ink" : "text-site-muted")}
            >
              {row.file ? <RiFileCodeLine className="size-4 shrink-0 text-site-faint" /> : <RiFolder3Line className="size-4 shrink-0 text-site-faint" />}
              <span className="truncate">{row.name}</span>
              {row.fresh && <span className="ms-auto rounded-[5px] bg-site-pro px-1.5 text-[10.5px] leading-4 font-medium text-site-pro-text">New</span>}
            </li>
          ))}
        </ul>
        <div className="min-w-0 flex-1">
          <div className="flex h-10 items-center border-b border-site-hairline px-4 text-[13px] text-site-ink">index.tsx</div>
          <ol className="py-3 font-mono text-[12px] leading-6 whitespace-pre text-site-ink">
            {CODE.map((line, i) => (
              <li key={i} className="flex">
                <span className="w-9 shrink-0 pe-3 text-end text-site-faint tabular-nums">{i + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* 4. Yours to change: a selected button, the page's look and its radius. */

function ThemeDrawing() {
  const dots = LOOKS.slice(0, 6);
  return (
    <div style={fade("both")} className="absolute inset-0 ps-6 pt-6">
      <div className={cx(PANE, "w-[440px] rounded-2xl px-5 py-4")}>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-[13px] text-site-muted">
            <span className="flex h-5 w-9 items-center justify-end rounded-full bg-site-ink p-0.5">
              <span className="size-4 rounded-full bg-site-surface shadow-sm" />
            </span>
            Weekly digest
          </div>
          <span className="mt-1 h-1.5 w-full rounded-full bg-site-hairline">
            <span className="block h-full w-[64%] rounded-full bg-site-ink" />
          </span>
        </div>
        <div className="relative mt-8 flex items-center gap-2">
          <span className="absolute -top-6 left-0 flex gap-1">
            <span className={CHIP}>Button</span>
            <span className={CHIP}>radius 0.75rem</span>
          </span>
          <span className={cx("relative grid h-9 place-items-center rounded-[12px] bg-site-ink px-4 text-[13px] font-medium text-site-page", "outline-2 outline-offset-2 outline-site-pro-icon")}>
            Save
            {["-top-[7px] -left-[7px]", "-top-[7px] -right-[7px]", "-bottom-[7px] -left-[7px]", "-bottom-[7px] -right-[7px]"].map((at) => (
              <span key={at} className={cx("absolute size-[7px] rounded-[1px] border border-site-pro-icon bg-site-surface", at)} />
            ))}
          </span>
          <span className="grid h-9 place-items-center rounded-[12px] px-4 text-[13px] font-medium text-site-ink ring-1 ring-site-hairline">Cancel</span>
        </div>
      </div>
      <div className={cx(PANE, "mt-3 flex w-[440px] flex-col gap-4 rounded-2xl px-5 py-4 text-[13px]")}>
        <div className="flex items-center gap-3">
          <span className="w-14 text-site-ink">Look</span>
          <span className="flex gap-2">
            {dots.map((look) => (
              <span
                key={look.id}
                style={{ background: look.swatch[2] }}
                className={cx("size-[18px] rounded-full", look.id === "ocean" && "ring-2 ring-site-surface outline-2 outline-site-ink")}
              />
            ))}
          </span>
          <span className="text-site-faint">Ocean</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-14 text-site-ink">Radius</span>
          <span className="relative h-1 w-40 rounded-full bg-site-hairline">
            <span className="absolute inset-y-0 left-0 w-3/4 rounded-full bg-site-ink" />
            <span className="absolute top-1/2 left-3/4 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-site-surface shadow-site-raised ring-1 ring-site-hairline" />
          </span>
          <span className="font-mono text-site-faint">0.75rem</span>
        </div>
      </div>
    </div>
  );
}

/* 5. Light and dark: one card, split down the middle, and the switch between them. */

const ROWS = [
  ["Inbox", "4"],
  ["Issues on you", "12"],
  ["Sprint hours", "120h"],
  ["Delivered", "64%"],
];

function ModeCard({ dark }: { dark?: boolean }) {
  return (
    <div className={cx("absolute inset-0", dark ? "bg-[#0d0d0f]" : "bg-[#f4f4f5]")}>
      <div className={cx("absolute top-[76px] left-1/2 w-[260px] -translate-x-1/2 rounded-2xl p-4 ring-1", dark ? "bg-[#18181b] text-zinc-100 ring-white/10" : "bg-white text-zinc-900 ring-black/[0.07]")}>
        <p className="text-[13px] font-medium">My week</p>
        <ul className="mt-3 flex flex-col">
          {ROWS.map(([label, value]) => (
            <li key={label} className={cx("flex h-8 items-center justify-between border-t text-[13px]", dark ? "border-white/[0.07]" : "border-black/[0.06]")}>
              <span className={dark ? "text-zinc-400" : "text-zinc-500"}>{label}</span>
              <span className="tabular-nums">{value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ModeDrawing() {
  return (
    <div className="absolute inset-0">
      <ModeCard />
      <div className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
        <ModeCard dark />
      </div>
      <span className="absolute inset-y-0 left-1/2 w-px bg-site-pro-icon/60" />
      <span className="absolute top-6 left-1/2 flex h-8 -translate-x-1/2 items-center gap-1 rounded-full bg-white p-1 shadow-site-raised ring-1 ring-black/10">
        <span className="grid size-6 place-items-center rounded-full bg-zinc-900 text-white">
          <RiSunLine className="size-3.5" />
        </span>
        <span className="grid size-6 place-items-center rounded-full text-zinc-500">
          <RiMoonLine className="size-3.5" />
        </span>
      </span>
    </div>
  );
}

/** What comes with every piece, in five drawings: the agent, MCP, the files, the look, the themes. */
export function FeatureBento() {
  return (
    <div className="mt-14 grid gap-4 lg:grid-cols-3">
      <Card title="Your agent finds and adds the right page" body="Ask in plain words: it searches the registry, reads the page's style skill and installs it." className="lg:col-span-2">
        <AgentDrawing />
      </Card>
      <Card title="Connect in one line, any MCP client" body="Claude Code, Cursor, VS Code, Codex or OpenCode, through the shadcn MCP server.">
        <McpDrawing />
      </Card>
      <Card title="One command, the whole page" body="Install with the shadcn CLI. The page lands in your repo as source, sidebar and data included.">
        <FilesDrawing />
      </Card>
      <Card title="Yours to change" body="Plain React and CSS variables. Pick a look, a radius or a font and keep the rest.">
        <ThemeDrawing />
      </Card>
      <Card title="Light and dark, built in" body="Every page follows your theme, and keeps working right to left and with reduced motion.">
        <ModeDrawing />
      </Card>
    </div>
  );
}
