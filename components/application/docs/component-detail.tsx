"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { RiArrowDownSLine, RiArrowRightSFill, RiFullscreenLine } from "@remixicon/react";

import {
  sectionOf,
  type Entry,
} from "@/components/application/docs/components-index";
import {
  DeviceStage,
  DeviceSwitcher,
  usePreviewDevice,
} from "@/components/application/docs/device-preview";
import {
  CopyInstall,
  DemoCode,
  Installation,
} from "@/components/application/docs/install";
import { LookPlayer } from "@/components/application/docs/look-player";
import { shapeOf } from "@/components/application/docs/skeletons";
import { factsOf, featuresOf, summaryOf } from "@/components/application/docs/summaries";
import { cx } from "@/utils/cx";
import { lookQuery, useCustom, useLook } from "@/components/application/docs/looks";
import { ThemeEditor } from "@/components/application/docs/theme-editor";
import {
  PaneloChart,
  slugOf,
} from "@/components/application/docs/panelo-catalog";
import {
  pill,
  ProTag,
  SiteTabPanel,
  SiteTabs,
} from "@/components/application/site/site-ui";

/** One catalogue item on its own page. The demo leads: a short header, then Preview / Code at once, so the live
 *  component is in the first screen; installation follows below it. */
export function ComponentDetail({ entry }: { entry: Entry }) {
  const section = sectionOf(entry.href)!;
  const slug = slugOf(entry.href);
  const preview = `/preview/${slug}${slug === "dashboard-pages-11" ? "?assistant" : ""}`;
  const look = useLook();
  const custom = useCustom();
  const [device, setDevice] = usePreviewDevice();
  // Full screen opens in the theme being previewed, customisation and all.
  const query = lookQuery(look, custom);
  const fullScreen = query ? `${preview}${preview.includes("?") ? "&" : "?"}${query}` : preview;
  const [view, setView] = useState("preview");
  // The Code tab takes the preview's height, so switching tabs doesn't make the page jump.
  const stage = useRef<HTMLDivElement>(null);
  const [stageHeight, setStageHeight] = useState<number>();

  return (
    <div className="mx-auto flex w-full max-w-[894px] flex-col pt-5 pb-10 sm:pt-7">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-site-body text-site-muted">
          {/* Each separator ends the item before it, so a wrapped line starts with a name, never a chevron. */}
          <li className="flex items-center gap-1.5">
            <Link href="/components" className="hover:text-site-ink">
              Components
            </Link>
            <RiArrowRightSFill className="size-3.5 text-site-faint" aria-hidden />
          </li>
          <li className="flex items-center gap-1.5">
            <Link href={`/components#${section.id}`} className="hover:text-site-ink">
              {section.title}
            </Link>
            <RiArrowRightSFill className="size-3.5 text-site-faint" aria-hidden />
          </li>
          <li aria-current="page" className="text-site-ink">
            {entry.name}
          </li>
        </ol>
      </nav>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-site-title text-site-ink">{entry.name}</h1>
        {entry.tier === "pro" && <ProTag />}
        <span className="ms-auto">
          <CopyInstall entry={entry} />
        </span>
      </div>
      <About entry={entry} />

      <SiteTabs
        label="View"
        value={view}
        onValueChange={(v) => {
          if (stage.current?.offsetHeight)
            setStageHeight(stage.current.offsetHeight);
          setView(v);
        }}
        items={[
          { value: "preview", label: "Preview" },
          { value: "code", label: "Code" },
        ]}
        className="mt-4"
        trailing={
          view === "preview" ? (
            <div className="flex items-center gap-2">
              <LookPlayer className="hidden md:inline-flex" />
              <ThemeEditor />
              {/* Device sizes need room to show a phone beside a tablet; on a phone the page already is one. */}
              <DeviceSwitcher
                device={device}
                onChange={setDevice}
                className="hidden sm:flex"
              />
              <a
                href={fullScreen}
                target="_blank"
                rel="noreferrer"
                aria-label="Open full screen"
                title="Open full screen"
                className="grid size-7 place-items-center rounded-full bg-site-pill text-site-muted transition-colors outline-none hover:bg-site-pill-hover hover:text-site-ink focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <RiFullscreenLine className="size-3.5" aria-hidden />
              </a>
            </div>
          ) : null
        }
      >
        {/* The preview stays mounted, so coming back from Code doesn't reload the live demo. */}
        <SiteTabPanel
          value="preview"
          keepMounted
          className="pt-3 data-hidden:hidden"
        >
          {/* Charts render in place on desktop, at the top so a chart that changes height never shifts its own controls;
              screens, and charts at tablet or phone size, run in a real viewport of the device's width. */}
          <div ref={stage}>
            {section.kind === "chart" && device === "desktop" ? (
              <div className="flex min-h-[420px] w-full justify-center overflow-hidden rounded-2xl border border-site-hairline bg-site-surface p-8">
                <div className="w-full max-w-4xl">
                  <PaneloChart slug={slug} />
                </div>
              </div>
            ) : (
              <DeviceStage device={device} src={preview} title={entry.name} shape={shapeOf(entry.href)} />
            )}
          </div>
        </SiteTabPanel>
        <SiteTabPanel value="code" className="pt-3">
          {view === "code" ? (
            <DemoCode entry={entry} slug={slug} height={stageHeight} />
          ) : null}
        </SiteTabPanel>
      </SiteTabs>
      <Installation entry={entry} slug={slug} />
    </div>
  );
}

/**
 * What the item is: its one-sentence summary, then Show more opens the full feature list and the facts. Both are in
 * the HTML when closed (hidden, not left out), so search engines and AI crawlers read all of it.
 */
function About({ entry }: { entry: Entry }) {
  const [open, setOpen] = useState(false);
  const features = featuresOf(entry);
  return (
    <div className="mt-2 max-w-[760px] text-site-body text-pretty text-site-muted">
      <p>
        {summaryOf(entry)}{" "}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="about-more"
          onClick={() => setOpen(!open)}
          className="inline-flex cursor-pointer items-center gap-0.5 rounded-sm whitespace-nowrap text-site-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          {open ? "Show less" : "Show more"}
          <RiArrowDownSLine className={cx("size-4 transition-transform duration-150", open && "rotate-180")} aria-hidden />
        </button>
      </p>
      <div id="about-more" hidden={!open} className="mt-4">
        {features.length > 1 ? (
          <ul aria-label="Features" className="flex list-disc flex-col gap-1.5 ps-5 marker:text-site-faint">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        ) : (
          <p>{features[0]}</p>
        )}
        <dl className="mt-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 border-t border-site-hairline pt-4">
          {factsOf(entry).map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="text-site-ink">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
