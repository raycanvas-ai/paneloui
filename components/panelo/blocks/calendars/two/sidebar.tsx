"use client";

import { type Ref, useEffect, useRef, useState } from "react";
import {
  AppWindow,
  Bell,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronDown,
  CirclePlay,
  Copy,
  HandHeart,
  Home,
  IdCard,
  Megaphone,
  Package,
  PanelLeftClose,
  Plug,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Tag,
  UserPlus,
  Users,
  X,
} from "@keyline-icons/react";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";

import { cn } from "@/components/panelo/lib/utils";

import type { Icon } from "./data";
import { defaultLabels, focusRing, formatter, popup, press, pressSmall, type Format, type SchedulerLabels } from "./lib";

/* -------------------------------------------------------------------------- */
/*  The studio's sidebar, on the page ground: a location switcher with        */
/*  notifications, a search that narrows every link, grouped links (the page  */
/*  you're on is the one white, raised row), then Invite and Tutorials. A     */
/*  248px column from 1024px that folds away, a drawer below that. Every list */
/*  is a prop.                                                                */
/* -------------------------------------------------------------------------- */

export type NavItem = { id: string; label: string; icon: Icon; href?: string };
export type NavSection = { label?: string; items: NavItem[] };
export type Location = { id: string; name: string };

export const NAV: NavSection[] = [
  { items: [{ id: "home", label: "Home", icon: Home }] },
  {
    label: "Workspace",
    items: [
      { id: "appointment", label: "Appointment", icon: CalendarDays },
      { id: "sales", label: "Sales", icon: Tag },
      { id: "customers", label: "Customers", icon: Users },
      { id: "report", label: "Report", icon: ChartColumn },
    ],
  },
  {
    label: "Catalog",
    items: [
      { id: "services", label: "Services", icon: HandHeart },
      { id: "products", label: "Products", icon: ShoppingBag },
      { id: "packages", label: "Packages", icon: Package },
    ],
  },
  {
    label: "Company",
    items: [
      { id: "staff", label: "Staff", icon: IdCard },
      { id: "marketing", label: "Marketing", icon: Megaphone },
      { id: "website", label: "Website", icon: AppWindow },
      { id: "integration", label: "Integration", icon: Plug },
    ],
  },
];

export const LOCATIONS: Location[] = [
  { id: "pwt", name: "PWT Location" },
  { id: "riverside", name: "Riverside Studio" },
  { id: "north", name: "North Loop" },
];

/** The bottom row. An item with id `invite` opens a copy-the-invite-link popover; the rest are links. */
export const FOOTER: NavItem[] = [
  { id: "invite", label: "Invite", icon: UserPlus },
  { id: "tutorials", label: "Tutorials", icon: CirclePlay, href: "#tutorials" },
];

/** Sample activity; `minutes` is how long ago, printed with fmt.ago in the page's locale. */
const NOTIFICATIONS = [
  {
    id: "n1",
    who: "Zara Malik",
    what: "joined the waitlist for Zumba",
    minutes: 2,
  },
  {
    id: "n2",
    who: "Ravi Kumar",
    what: "confirmed Personal training",
    minutes: 60,
  },
  {
    id: "n3",
    who: "Liam Torres",
    what: "canceled Yoga on Friday",
    minutes: 180,
  },
];

/* ---------------------------------- Kit ----------------------------------- */

/** Focus draws inside the row, so the scroll area never clips it. */
const insetFocus = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";
/** Shadow as border: three soft layers in light, one white ring in dark. */
const raised =
  "shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.04)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]";

const row = cn(
  "relative flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start text-[13.5px] text-foreground/75 transition-[background-color,color,box-shadow] duration-150 ease-out hover:bg-foreground/[0.045] hover:text-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-foreground/55",
  "aria-[current=page]:bg-card aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:[&>svg]:text-foreground",
  "aria-[current=page]:shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.04)] dark:aria-[current=page]:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]",
  insetFocus,
);
const iconButton = cn(
  "relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground data-open:bg-foreground/[0.06] data-open:text-foreground [&_svg]:size-[18px]",
  pressSmall,
  focusRing,
);
const outline = cn(
  "inline-flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] font-medium whitespace-nowrap text-foreground/85 hover:text-foreground data-open:bg-foreground/[0.03] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground/60",
  raised,
  press,
  focusRing,
);
const surface = cn(popup, "z-50 rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border/70 outline-none");
const menuItem =
  "flex h-8 cursor-default items-center gap-2.5 rounded-lg px-2 text-[13.5px] text-foreground/85 outline-none select-none data-highlighted:bg-foreground/[0.05] data-highlighted:text-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";
const menuLabel = "px-2 pt-1.5 pb-1 text-[12px] leading-4 text-muted-foreground";
const groupLabel = "px-2 pb-1 text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase";

/* ---------------------------------- Parts --------------------------------- */

/** The studio's mark: a dark tile with a storefront. */
function StoreTile({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center bg-foreground text-background", className)}>
      <Store className="size-[62%]" strokeWidth={2} />
    </span>
  );
}

function Switcher({
  locations,
  value,
  onValue,
  labels: L,
}: {
  locations: Location[];
  value: string;
  onValue: (id: string) => void;
  labels: SchedulerLabels;
}) {
  const here = locations.find((l) => l.id === value) ?? locations[0];
  if (!here) return <span className="min-w-0 flex-1" />;
  return (
    <Menu>
      <MenuTrigger
        aria-label={L.switchLocation(here.name)}
        className={cn(
          "-ms-1 flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-lg ps-1.5 pe-2 transition-[background-color] duration-150 ease-out hover:bg-foreground/[0.045] data-open:bg-foreground/[0.06]",
          insetFocus,
        )}
      >
        <StoreTile className="size-5 rounded-[6px]" />
        <span className="truncate text-[14px] font-semibold tracking-[-0.01em]">{here.name}</span>
        <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      </MenuTrigger>
      <MenuContent align="start" sideOffset={6} className={cn(surface, "w-60")}>
        <MenuGroup aria-label={L.locations}>
          <p aria-hidden className={menuLabel}>
            {L.locations}
          </p>
          <MenuRadioGroup value={here.id} onValueChange={(v: unknown) => onValue(v as string)}>
            {locations.map((l) => (
              <MenuRadioItem key={l.id} value={l.id} closeOnSelect className={cn(menuItem, "group/item")}>
                <StoreTile className="size-5 rounded-[6px] [&_svg]:text-background!" />
                <span className="min-w-0 flex-1 truncate">{l.name}</span>
                <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator className="-mx-1 my-1 h-px bg-border/70" />
        <MenuItem onSelect={() => (window.location.hash = "locations/new")} className={menuItem}>
          <Plus aria-hidden />
          {L.newLocation}
        </MenuItem>
        <MenuItem onSelect={() => (window.location.hash = "locations/settings")} className={menuItem}>
          <Settings aria-hidden />
          {L.locationSettings}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

/** Recent activity; opening it clears the dot. */
function Notifications({ labels: L, fmt }: { labels: SchedulerLabels; fmt: Format }) {
  const [unread, setUnread] = useState(true);
  return (
    <Menu onOpenChange={(open: boolean) => open && setUnread(false)}>
      <MenuTrigger aria-label={unread ? L.notificationsUnread : L.notifications} className={iconButton}>
        <Bell aria-hidden />
        <span
          aria-hidden
          className={cn(
            "absolute end-[7px] top-[6px] size-[7px] rounded-full bg-(--ap-accent) ring-2 ring-background transition-opacity duration-150",
            !unread && "opacity-0",
          )}
        />
      </MenuTrigger>
      <MenuContent align="start" sideOffset={6} className={cn(surface, "w-72")}>
        <p className={menuLabel}>{L.notifications}</p>
        {NOTIFICATIONS.map((n) => (
          <MenuItem key={n.id} className={cn(menuItem, "h-auto items-start py-2")}>
            <span className="min-w-0 flex-1 text-[13px] leading-[18px]">
              <span className="font-medium text-foreground">{n.who}</span> {n.what}
            </span>
            <span className="shrink-0 text-[12px] leading-[18px] text-muted-foreground tabular-nums">
              {fmt.ago(new Date(0), new Date(n.minutes * 60_000))}
            </span>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

/** The invite link for this location, with a Copy button whose label swaps to Copied without changing width. */
function Invite({ item, location, labels: L }: { item: NavItem; location: string; labels: SchedulerLabels }) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    void navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  return (
    // The link is read on open (client only), so the server and the browser render the same markup.
    <Popover onOpenChange={(open: boolean) => open && setLink(`${window.location.origin}/join/${location}`)}>
      <PopoverTrigger aria-haspopup="dialog" className={outline}>
        <item.icon aria-hidden strokeWidth={1.75} />
        <span className="truncate">{item.label}</span>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        aria-label={item.label}
        className={cn(surface, "w-[min(18rem,calc(100vw-2rem))] p-3")}
      >
        <p className="text-[13.5px] leading-5 font-medium">{L.inviteTitle}</p>
        <p className="mt-0.5 text-[12.5px] leading-[18px] text-muted-foreground">{L.inviteHint}</p>
        <div className="mt-3 flex items-center gap-2">
          <input
            readOnly
            value={link}
            aria-label={L.inviteLink}
            dir="ltr"
            onFocus={(e) => e.currentTarget.select()}
            className="h-8 min-w-0 flex-1 truncate rounded-lg bg-foreground/[0.045] px-2.5 text-[13px] text-foreground/85 outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          />
          <button type="button" onClick={copy} className={cn(outline, "shrink-0")}>
            <span aria-hidden className="grid *:col-start-1 *:row-start-1">
              <Check className={cn("transition-opacity duration-150", !copied && "opacity-0")} />
              <Copy className={cn("transition-opacity duration-150", copied && "opacity-0")} />
            </span>
            <span className="grid *:col-start-1 *:row-start-1">
              <span className={cn("transition-opacity duration-150", copied && "opacity-0")}>{L.copy}</span>
              <span aria-hidden={!copied} className={cn("transition-opacity duration-150", !copied && "opacity-0")}>
                {L.copied}
              </span>
            </span>
          </button>
        </div>
        <p role="status" className="sr-only">
          {copied ? L.linkCopied : ""}
        </p>
      </PopoverContent>
    </Popover>
  );
}

/* --------------------------------- Sidebar -------------------------------- */

const DEFAULT_FMT = formatter();

type Props = {
  nav?: NavSection[];
  footer?: NavItem[];
  locations?: Location[];
  location: string;
  onLocation: (id: string) => void;
  /** The id of the page you're on. */
  current: string;
  onNavigate: (id: string) => void;
  /** The desktop column: a button that folds it away (focus moves to the one that brings it back). */
  onFold?: () => void;
  foldRef?: Ref<HTMLButtonElement>;
  /** The phone drawer: a close button instead. */
  onClose?: () => void;
  /** The "Built with Panelo" link at the foot (default on). */
  credit?: boolean;
  /** Shell strings; defaults to the Scheduler's English labels. */
  labels?: SchedulerLabels;
  fmt?: Format;
  className?: string;
};

export function Sidebar({
  nav = NAV,
  footer = FOOTER,
  locations = LOCATIONS,
  location,
  onLocation,
  current,
  onNavigate,
  onFold,
  foldRef,
  onClose,
  credit = true,
  labels: L = defaultLabels,
  fmt = DEFAULT_FMT,
  className,
}: Props) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const hits = q
    ? nav.flatMap((s) => s.items.filter((i) => i.label.toLowerCase().includes(q)).map((i) => ({ item: i, meta: s.label })))
    : [];

  // ⌘K / Ctrl+K jumps to the search box, when this copy of the sidebar is on screen (not the hidden drawer, not the folded column).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k" || !input.current?.offsetParent) return;
      input.current.focus();
      if (document.activeElement === input.current) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const link = (item: NavItem, meta?: string) => (
    <a
      href={item.href ?? `#${item.id}`}
      aria-current={item.id === current ? "page" : undefined}
      onClick={() => onNavigate(item.id)}
      className={row}
    >
      <item.icon aria-hidden strokeWidth={1.75} />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {meta ? <span className="shrink-0 text-[12px] text-muted-foreground">{meta}</span> : null}
    </a>
  );

  return (
    <nav aria-label={L.mainNav} className={cn("flex h-full min-h-0 w-[248px] flex-col", className)}>
      <div className="flex h-[52px] shrink-0 items-center gap-1 ps-3 pe-2">
        <div className="flex min-w-0 flex-1">
          <Switcher locations={locations} value={location} onValue={onLocation} labels={L} />
        </div>
        <Notifications labels={L} fmt={fmt} />
        {onClose ? (
          <button type="button" aria-label={L.closeNavigation} onClick={onClose} className={iconButton}>
            <X aria-hidden />
          </button>
        ) : onFold ? (
          <button ref={foldRef} type="button" aria-label={L.hideSidebar} onClick={onFold} className={iconButton}>
            <PanelLeftClose aria-hidden className="rtl:-scale-x-100" />
          </button>
        ) : null}
      </div>

      <div className="relative mx-2 mb-1 shrink-0">
        <Search aria-hidden className="pointer-events-none absolute start-2 top-2.5 size-4 text-muted-foreground" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            if (query) setQuery("");
            else e.currentTarget.blur();
          }}
          placeholder={L.search}
          aria-label={L.searchSidebar}
          autoComplete="off"
          spellCheck={false}
          className="h-9 w-full rounded-lg bg-foreground/[0.045] ps-8.5 pe-11 text-[13.5px] text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-foreground/[0.06] focus-visible:bg-card focus-visible:ring-2 focus-visible:ring-ring/60 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query ? (
          <button
            type="button"
            aria-label={L.clearSearch}
            onClick={() => (setQuery(""), input.current?.focus())}
            className={cn(iconButton, "absolute end-1.5 top-1.5 size-6 rounded-md [&_svg]:size-3.5")}
          >
            <X aria-hidden />
          </button>
        ) : (
          // dir sits on the inner bdi: on the kbd it would flip `end-2` onto the RTL search icon.
          <kbd className="pointer-events-none absolute end-2 top-2 grid h-5 place-items-center rounded-[5px] bg-foreground/[0.06] px-1.5 font-sans text-[11px] font-medium text-muted-foreground">
            <bdi dir="ltr">⌘K</bdi>
          </kbd>
        )}
      </div>

      {/* Results replace the groups while you type, in place and without motion. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-2 pb-3 [scrollbar-width:none]">
        {q ? (
          <>
            <p role="status" className="px-2 pb-1 text-[12px] text-muted-foreground tabular-nums">
              {hits.length === 0 ? L.noSidebarMatch(query.trim()) : L.results(hits.length)}
            </p>
            {hits.length ? (
              <ul className="flex flex-col gap-0.5">
                {hits.map(({ item, meta }) => (
                  <li key={item.id}>{link(item, meta)}</li>
                ))}
              </ul>
            ) : (
              <button
                type="button"
                onClick={() => (setQuery(""), input.current?.focus())}
                className={cn(
                  "mx-2 mt-1 cursor-pointer rounded text-[13px] font-medium text-foreground underline-offset-2 hover:underline",
                  insetFocus,
                )}
              >
                {L.clearSearch}
              </button>
            )}
          </>
        ) : (
          nav.map((section, i) => (
            <div
              key={section.label ?? i}
              role={section.label ? "group" : undefined}
              aria-label={section.label}
              className={cn(i > 0 && "mt-5")}
            >
              {section.label ? (
                <p aria-hidden className={groupLabel}>
                  {section.label}
                </p>
              ) : null}
              <ul className="flex flex-col gap-0.5">
                {section.items.map((item) => (
                  <li key={item.id}>{link(item)}</li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {footer.length ? (
        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-border/70 p-2">
          {footer.map((item) =>
            item.id === "invite" ? (
              <Invite key={item.id} item={item} location={location} labels={L} />
            ) : (
              <a key={item.id} href={item.href ?? `#${item.id}`} onClick={() => onNavigate(item.id)} className={outline}>
                <item.icon aria-hidden strokeWidth={1.75} />
                <span className="truncate">{item.label}</span>
              </a>
            ),
          )}
        </div>
      ) : null}
      {/* MIT credit: pass credit={false} to remove. */}
      {credit ? (
          <a href="https://www.paneloui.com/?ref=built-with" target="_blank" rel="noopener" className="mx-2 mb-1 block w-fit rounded px-2 py-1 text-[11px] leading-4 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              Built with Panelo
          </a>
      ) : null}
    </nav>
  );
}
