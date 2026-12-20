"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RiCheckLine, RiFileCopyLine, RiPaletteLine, RiRestartLine } from "@remixicon/react";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";

import { Swatch } from "@/components/application/docs/look-player";
import { FONTS, LOOKS, lookById, preloadLookFonts, RADII, transitionTo, useCustom, useLook, type Custom, type FontId } from "@/components/application/docs/looks";
import { cx } from "@/utils/cx";

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
/** The tokens a Panelo theme sets, in the order shadcn's globals.css lists them. */
const TOKENS = ["radius", "background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "border", "input", "ring", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "hairline", "font-sans"];
/** Stands for "the theme's own value" in the segmented controls. */
const OWN = "theme";

/**
 * The preview's theme as CSS to paste into globals.css: every token as the preview is wearing it right now, read off
 * the preview itself, so it's exactly what's on screen. One block, `:root` for a light theme or `.dark` for a dark
 * one. next/font's fallback faces are left out of the font stack, they only exist on this site.
 */
function themeCss(name: string) {
  const frame = document.querySelector<HTMLIFrameElement>("iframe[data-look-frame]");
  const el = frame?.contentDocument?.querySelector<HTMLElement>("[data-panelo]") ?? document.querySelector<HTMLElement>("main [data-panelo]");
  const view = el?.ownerDocument.defaultView;
  if (!el || !view) return null;
  const style = view.getComputedStyle(el);
  const dark = !!el.closest(".dark");
  // The build ships colours as lab(); shadcn themes are written in oklch. A colour mixed in oklch serialises in oklch,
  // so the browser does the conversion. Rounded to 3 places, which is below what an eye can tell apart.
  const probe = el.ownerDocument.body.appendChild(el.ownerDocument.createElement("span"));
  const oklch = (color: string) => {
    probe.style.color = `color-mix(in oklch, ${color}, ${color})`;
    const out = view.getComputedStyle(probe).color;
    const m = out.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(.*)\)$/);
    if (!m) return color;
    // Lightness and chroma to 3 places; hue to the degree (the lab round trip leaves noise), and 0 on a grey.
    const chroma = +(+m[2]).toFixed(3);
    return `oklch(${+(+m[1]).toFixed(3)} ${chroma} ${chroma ? Math.round(+m[3]) : 0}${m[4].replace(/\d*\.\d+/g, (n) => String(+(+n).toFixed(3)))})`;
  };
  const lines = TOKENS.flatMap((token) => {
    let value = style.getPropertyValue(`--${token}`).trim();
    if (/^(lab|lch|oklab|oklch|rgb|hsl|color)\(|^#/.test(value)) value = oklch(value);
    if (token === "font-sans")
      value = value
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part && !/fallback/i.test(part))
        .join(", ");
    return value ? [`  --${token}: ${value};`] : [];
  });
  probe.remove();
  return `/* Panelo theme: ${name}. Paste it over the ${dark ? ".dark" : ":root"} block in your globals.css. */\n${dark ? ".dark" : ":root"} {\n${lines.join("\n")}\n}\n`;
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  const id = `theme-${label.toLowerCase()}`;
  return (
    <div role="group" aria-labelledby={id} className="mt-4">
      <p id={id} className="mb-2 text-site-chip text-site-muted">
        {label}
      </p>
      {children}
    </div>
  );
}

/** Theme's own value first, then the steps: a pill row like the device switcher. */
function Steps({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <SegmentedControl aria-label={label} value={value} onValueChange={(v: string | null) => v && onChange(v)} className="flex h-8 items-center gap-0.5 rounded-full bg-site-pill p-0.5">
      {options.map((o, i) => (
        <SegmentedControlItem
          key={o.value}
          value={o.value}
          className={cx(
            // "Theme" sizes to its word; the steps share the rest.
            i === 0 ? "flex-none px-2.5" : "min-w-0 flex-1 px-1",
            "h-7 cursor-pointer rounded-full text-site-chip text-site-muted transition-colors duration-150",
            "hover:text-site-ink data-checked:bg-site-surface data-checked:text-site-ink data-checked:shadow-site-raised",
            ring,
          )}
        >
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}

/**
 * Customize: the theme editor beside "Preview themes". Pick one of the looks as a starting point, then a radius
 * and font over it; the preview takes each change live, with the looks' one-step cross-fade, and the choice
 * carries to every other component page. Copy theme CSS hands over exactly what's on screen.
 */
export function ThemeEditor({ className }: { className?: string }) {
  const look = useLook();
  const custom = useCustom();
  const [pageDark, setPageDark] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setPageDark(document.documentElement.classList.contains("dark")), []);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  // With no look picked, the preview wears the page's own light or dark theme.
  const shown = lookById(look) ?? lookById(pageDark ? "dark" : "light")!;
  const edit = (patch: Partial<Custom>) => {
    const next = { ...custom, ...patch };
    for (const key of Object.keys(next) as (keyof Custom)[]) if (!next[key]) delete next[key];
    transitionTo(look, next);
  };
  const edited = look !== null || Object.keys(custom).length > 0;
  const name = [shown.name, custom.radius && `${custom.radius}rem radius`, custom.font && FONTS[custom.font].name].filter(Boolean).join(", ");

  const copy = async () => {
    const css = themeCss(name);
    if (!css) return;
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
    } catch {
      // Clipboard blocked: nothing to confirm.
    }
  };

  return (
    <Popover onOpenChange={(open: boolean) => open && preloadLookFonts()}>
      <PopoverTrigger
        aria-haspopup="dialog"
        className={cx(
          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-site-pill ps-2 pe-2.5 text-site-chip font-medium text-site-ink transition-colors hover:bg-site-pill-hover data-open:bg-site-pill-hover",
          ring,
          className,
        )}
      >
        <RiPaletteLine className="size-3.5" aria-hidden />
        Customize
        {/* Marks a preview that isn't wearing its stock theme. */}
        {edited ? <span aria-hidden className="size-1.5 rounded-full bg-site-pro-icon" /> : null}
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" sideOffset={8} collisionPadding={16} aria-label="Customize the theme" className="z-50 w-[min(19.5rem,calc(100vw-2rem))] rounded-2xl bg-site-surface p-4 shadow-site-raised ring-1 ring-site-hairline">
        <div className="flex items-center justify-between">
          <p className="text-site-body-medium text-site-ink">Customize</p>
          <button
            type="button"
            disabled={!edited}
            onClick={() => transitionTo(null, {})}
            className={cx("inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-site-chip text-site-muted hover:bg-site-pill hover:text-site-ink disabled:pointer-events-none disabled:opacity-40", ring)}
          >
            <RiRestartLine className="size-3.5" aria-hidden />
            Reset
          </button>
        </div>

        <Group label="Theme">
          <div className="grid grid-cols-4 gap-1">
            {LOOKS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={shown.id === l.id}
                onClick={() => l.id !== shown.id && transitionTo(l.id)}
                className={cx(
                  "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl pt-2 pb-1.5 text-[11.5px] text-site-muted transition-colors hover:bg-site-pill hover:text-site-ink aria-pressed:bg-site-pill aria-pressed:text-site-ink",
                  ring,
                )}
              >
                <Swatch look={l} className="size-6" />
                {l.name}
              </button>
            ))}
          </div>
        </Group>

        <Group label="Radius">
          <Steps label="Radius" value={custom.radius ?? OWN} onChange={(v) => edit({ radius: v === OWN ? undefined : v })} options={[{ value: OWN, label: "Theme" }, ...RADII.map((r) => ({ value: r, label: r }))]} />
        </Group>

        <Group label="Font">
          <Steps
            label="Font"
            value={custom.font ?? OWN}
            onChange={(v) => edit({ font: v === OWN ? undefined : (v as FontId) })}
            options={[{ value: OWN, label: "Theme" }, ...(Object.keys(FONTS) as FontId[]).map((f) => ({ value: f, label: FONTS[f].name }))]}
          />
        </Group>

        <button
          type="button"
          onClick={copy}
          className={cx("mt-5 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-site-ink text-site-body-medium text-site-page transition-transform active:scale-[0.98]", ring)}
        >
          {copied ? <RiCheckLine className="size-4" aria-hidden /> : <RiFileCopyLine className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy theme CSS"}
        </button>
        <p role="status" className="sr-only">
          {copied ? "Theme CSS copied" : ""}
        </p>
      </PopoverContent>
    </Popover>
  );
}
