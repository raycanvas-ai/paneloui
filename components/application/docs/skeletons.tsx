import type { ReactNode } from "react";
import { RiArrowDownSLine, RiArrowRightSFill } from "@remixicon/react";

import { ALL_ENTRIES, sectionOf } from "@/components/application/docs/components-index";
import { GUIDES } from "@/components/application/docs/guide-list";
import { ScreenFrame } from "@/components/application/docs/preview-frames";
import { summaryOf } from "@/components/application/docs/summaries";
import { ProTag } from "@/components/application/site/site-ui";
import { cx } from "@/utils/cx";

/*
 * The library's loading shapes. Whatever is already known is drawn for real: a component page's breadcrumb, title,
 * Pro tag, summary and tabs come from the catalogue, a guide's title from the guide list. Only what isn't known yet
 * is a shape, and each shape is the kind of screen it stands in for (an app shell, a login, a sidebar, a settings
 * page, a landing section, a chart), drawn at the block's own 1440×900 and scaled like the live preview, so when
 * the real one settles in, nothing moves. Shapes are text-thin bars and hairline outlines, and breathe together.
 */

/** A line of text: as tall as the text's x-height, centred in its line box, ends rounded. */
const line = "block shrink-0 rounded-full bg-site-ink/[0.07]";
/** A panel or card: an outline, never a filled slab. */
const panel = "rounded-xl border border-site-ink/[0.08]";

export type Shape = "shell" | "split" | "sidebar" | "page" | "section" | "chart";
const SHAPES: Record<string, Shape> = { "login-pages": "split", sidebars: "sidebar", settings: "page", "profile-pages": "page", elements: "section", charts: "chart" };
/** The kind of screen a catalogue item is, for its loading shape. */
export const shapeOf = (href: string): Shape => SHAPES[sectionOf(href)?.id ?? ""] ?? "shell";

const Bars = ({ widths, className }: { widths: number[]; className?: string }) => (
  <>
    {widths.map((w, i) => (
      <span key={i} className={cx(line, className)} style={{ width: w }} />
    ))}
  </>
);

/** A sidebar row: an icon and a label. */
const NavRow = ({ w }: { w: number }) => (
  <div className="flex h-5 items-center gap-3">
    <span className="size-4 shrink-0 rounded-[5px] bg-site-ink/[0.07]" />
    <span className={cx(line, "h-2.5")} style={{ width: w }} />
  </div>
);

function SidebarShape({ className }: { className?: string }) {
  return (
    <div className={cx("flex w-[256px] shrink-0 flex-col border-e border-site-ink/[0.07] px-5 py-5", className)}>
      <div className="flex items-center gap-2.5">
        <span className="size-7 rounded-lg bg-site-ink/[0.07]" />
        <span className={cx(line, "h-3 w-24")} />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        {[118, 86, 132, 98, 74].map((w, i) => (
          <NavRow key={i} w={w} />
        ))}
      </div>
      <span className={cx(line, "mt-9 h-2 w-14")} />
      <div className="mt-5 flex flex-col gap-4">
        {[104, 128, 90, 112].map((w, i) => (
          <NavRow key={i} w={w} />
        ))}
      </div>
      <div className="mt-auto flex items-center gap-3 border-t border-site-ink/[0.07] pt-4">
        <span className="size-8 rounded-full bg-site-ink/[0.07]" />
        <div className="flex flex-col gap-2">
          <Bars widths={[96, 132]} className="h-2.5" />
        </div>
      </div>
    </div>
  );
}

/** An app screen: sidebar, top bar, a title, a row of stat cards and a table. */
function ShellShape({ compact }: { compact: boolean }) {
  return (
    <div className="flex size-full">
      {compact ? null : <SidebarShape />}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-site-ink/[0.07] px-8">
          <span className={cx(line, "h-3 w-44")} />
          <span className="ms-auto h-9 w-28 rounded-full border border-site-ink/[0.07]" />
          <span className="size-9 rounded-full border border-site-ink/[0.07]" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-7 p-8">
          <div className="flex flex-col gap-3">
            <span className={cx(line, "h-5 w-64")} />
            <span className={cx(line, "h-3 w-[420px] max-w-full")} />
          </div>
          <div className={cx("grid gap-4", compact ? "grid-cols-2" : "grid-cols-4")}>
            {Array.from({ length: compact ? 2 : 4 }, (_, i) => (
              <div key={i} className={cx(panel, "flex h-[118px] flex-col justify-between p-5")}>
                <span className={cx(line, "h-2.5 w-20")} />
                <span className={cx(line, "h-5 w-32")} />
              </div>
            ))}
          </div>
          <div className={cx(panel, "flex min-h-0 flex-1 flex-col overflow-hidden")}>
            <div className="flex h-12 shrink-0 items-center gap-10 border-b border-site-ink/[0.07] px-5">
              <Bars widths={compact ? [64, 72] : [72, 64, 88, 56]} className="h-2.5" />
            </div>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="flex h-[54px] shrink-0 items-center gap-10 border-b border-site-ink/[0.07] px-5">
                <span className="size-4 shrink-0 rounded-[5px] bg-site-ink/[0.07]" />
                <span className={cx(line, "h-2.5")} style={{ width: 150 - ((i * 37) % 60) }} />
                {compact ? null : <span className={cx(line, "h-2.5")} style={{ width: 96 - ((i * 23) % 30) }} />}
                <span className={cx(line, "ms-auto h-2.5")} style={{ width: 72 + ((i * 19) % 40) }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A sign-in: the form centred in its half, the art panel inset in the other. */
function SplitShape({ compact }: { compact: boolean }) {
  return (
    <div className="flex size-full">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex w-[360px] flex-col items-center">
          <span className="size-12 rounded-xl bg-site-ink/[0.07]" />
          <span className={cx(line, "mt-7 h-5 w-60")} />
          <span className={cx(line, "mt-3 h-3 w-72")} />
          {[0, 1].map((i) => (
            <div key={i} className="mt-7 flex w-full flex-col gap-2.5">
              <span className={cx(line, "h-2.5 w-16")} />
              <span className="h-11 w-full rounded-lg border border-site-ink/[0.07]" />
            </div>
          ))}
          <span className="mt-8 h-11 w-full rounded-lg bg-site-ink/[0.07]" />
          <div className="mt-7 grid w-full grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-11 rounded-lg border border-site-ink/[0.07]" />
            ))}
          </div>
        </div>
      </div>
      {compact ? null : <div className="m-4 flex-1 rounded-[28px] border border-site-ink/[0.07]" />}
    </div>
  );
}

/** A page with no app shell: a title over rows of settings, each a label beside its control. */
function PageShape() {
  return (
    <div className="mx-auto flex size-full max-w-[960px] flex-col px-10 pt-14">
      <span className={cx(line, "h-5 w-48")} />
      <span className={cx(line, "mt-3 h-3 w-80")} />
      <div className="mt-10 flex flex-col">
        {[140, 120, 160, 110, 150].map((w, i) => (
          <div key={i} className="flex items-start gap-10 border-t border-site-ink/[0.07] py-7">
            <div className="flex w-[280px] shrink-0 flex-col gap-2.5">
              <span className={cx(line, "h-3")} style={{ width: w }} />
              <span className={cx(line, "h-2.5")} style={{ width: w + 60 }} />
            </div>
            <span className={cx(panel, "h-20 flex-1")} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A landing section: a strip of cards over a centred headline, a line of copy and a button. */
function SectionShape() {
  return (
    <div className="flex size-full flex-col items-center justify-center">
      <div className="flex gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className={cx(panel, "flex h-44 w-56 flex-col gap-3 p-5")}>
            <span className="size-9 rounded-full bg-site-ink/[0.07]" />
            <Bars widths={[120, 160, 100]} className="h-2.5" />
          </div>
        ))}
      </div>
      <span className={cx(line, "mt-14 h-8 w-[440px]")} />
      <span className={cx(line, "mt-5 h-3.5 w-[520px]")} />
      <span className={cx(line, "mt-2.5 h-3.5 w-[380px]")} />
      <span className="mt-8 h-11 w-36 rounded-full bg-site-ink/[0.07]" />
    </div>
  );
}

/** A chart: a title and legend over bars on a baseline. */
function ChartShape() {
  return (
    <div className="flex size-full flex-col">
      <div className="flex items-center gap-3">
        <span className={cx(line, "h-3.5 w-36")} />
        <span className={cx(line, "ms-auto h-2.5 w-16")} />
        <span className={cx(line, "h-2.5 w-16")} />
      </div>
      <span className={cx(line, "mt-3 h-6 w-28")} />
      <div className="mt-8 flex min-h-[220px] flex-1 items-end gap-[3%] border-b border-site-ink/[0.07]">
        {[42, 58, 50, 66, 54, 72, 61, 80, 68, 88, 74, 94].map((h, i) => (
          <span key={i} className="flex-1 rounded-t-md bg-site-ink/[0.07]" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

/** A block's loading shape at the block's own size; its parent sets that size (1440×900, or a device's). */
export function BlockShape({ shape, compact = false, className }: { shape: Shape; compact?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cx("animate-skeleton size-full bg-site-surface", className)}>
      {shape === "split" ? (
        <SplitShape compact={compact} />
      ) : shape === "sidebar" ? (
        <SidebarShape className="h-full" />
      ) : shape === "page" ? (
        <PageShape />
      ) : shape === "section" ? (
        <SectionShape />
      ) : shape === "chart" ? (
        <div className="p-10">
          <ChartShape />
        </div>
      ) : (
        <ShellShape compact={compact} />
      )}
    </div>
  );
}

/** The preview stage while it loads, as the component page frames it: a chart in its box, a screen at 1440×900. */
export function StageShape({ shape }: { shape: Shape }) {
  if (shape === "chart")
    return (
      <div className="animate-skeleton flex min-h-[420px] w-full justify-center rounded-2xl border border-site-hairline bg-site-surface p-8">
        <div className="flex w-full max-w-4xl">
          <ChartShape />
        </div>
      </div>
    );
  return (
    <div className="relative aspect-[1440/900] w-full overflow-hidden rounded-2xl border border-site-hairline bg-site-surface">
      <ScreenFrame width={1440} height={900}>
        <BlockShape shape={shape} />
      </ScreenFrame>
    </div>
  );
}

/** Breadcrumb items, as the real pages set them. */
function Crumbs({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-site-body text-site-muted">
      {items.map((item, i) => (
        <span key={item} className={cx("flex items-center gap-1.5", i === items.length - 1 && "text-site-ink")}>
          {item}
          {i < items.length - 1 ? <RiArrowRightSFill className="size-3.5 text-site-faint" aria-hidden /> : null}
        </span>
      ))}
    </div>
  );
}

/** Lines of body text not known yet (20px lines, 10px bars). */
const TextLines = ({ widths }: { widths: string[] }) => (
  <div className="animate-skeleton flex flex-col">
    {widths.map((w, i) => (
      <span key={i} className={cx(line, "my-[5px] h-2.5")} style={{ width: w }} />
    ))}
  </div>
);

/** A component page: everything above the preview for real, then the preview's shape. */
function ComponentPageShape({ path }: { path: string }) {
  const entry = ALL_ENTRIES.find((e) => e.href === path);
  const section = sectionOf(path);
  if (!entry || !section) return <CatalogShape />;
  return (
    <div className="mx-auto flex w-full max-w-[894px] flex-col pt-5 pb-10 sm:pt-7">
      <Crumbs items={["Components", section.title, entry.name]} />
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-site-title text-site-ink">{entry.name}</p>
        {entry.tier === "pro" ? <ProTag /> : null}
      </div>
      <p className="mt-2 max-w-[760px] text-site-body text-pretty text-site-muted">
        {summaryOf(entry)}{" "}
        <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-site-ink">
          Show more
          <RiArrowDownSLine className="size-4" aria-hidden />
        </span>
      </p>
      <div className="mt-4 flex gap-[22px] border-b border-site-hairline">
        {["Preview", "Code"].map((tab, i) => (
          <span key={tab} className={cx("relative pt-4 pb-2.5 text-site-body-medium", i === 0 ? "text-site-ink after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-site-ink" : "text-site-muted")}>
            {tab}
          </span>
        ))}
      </div>
      <div className="pt-3">
        <StageShape shape={shapeOf(path)} />
      </div>
    </div>
  );
}

/** A guide: breadcrumb and title for real, then its lead, a heading and steps with code. */
function GuideShape({ path }: { path: string }) {
  const title = GUIDES.find((g) => g.href === path)?.name;
  return (
    <div className="mx-auto flex w-full max-w-[894px] flex-col pt-5 pb-10 sm:pt-7">
      {title ? <Crumbs items={["Getting started", title]} /> : null}
      {title ? <p className="mt-3 text-site-title text-site-ink">{title}</p> : <span className={cx(line, "mt-3 h-7 w-64")} />}
      <div className="mt-2 max-w-[760px]">
        <TextLines widths={["100%", "62%"]} />
      </div>
      <div className="animate-skeleton mt-12 flex flex-col">
        <span className={cx(line, "my-[7px] h-6 w-56")} />
        {[0, 1].map((i) => (
          <div key={i} className="mt-5 flex gap-3">
            <span className="size-7 shrink-0 rounded-full bg-site-ink/[0.07]" />
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <span className={cx(line, "my-[5px] h-2.5 w-60")} />
              <span className={cx(panel, "h-[88px]")} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The catalogue: its headline, the category tabs and a grid of preview cards. */
function CatalogShape() {
  return (
    <div className="flex w-full flex-col pt-6 sm:pt-10">
      <div className="animate-skeleton flex flex-col">
        <span className={cx(line, "my-2 h-5 w-[460px] max-w-full")} />
        <span className={cx(line, "my-2 h-5 w-[320px] max-w-full")} />
      </div>
      <div className="animate-skeleton mt-12 flex h-[46px] items-end gap-6 border-b border-site-hairline pb-3">
        <Bars widths={[28, 64, 52, 72, 60, 48]} className="h-2.5" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3">
            <StageShape shape="shell" />
            <span className={cx(line, "animate-skeleton h-2.5 w-40")} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The loading shape for a library path. */
export function PageSkeleton({ path }: { path: string }): ReactNode {
  if (path.startsWith("/docs")) return <GuideShape path={path} />;
  if (path.startsWith("/components/")) return <ComponentPageShape path={path} />;
  return <CatalogShape />;
}
