import { useState } from "react";

import type { StatusDef, StatusKind, Tone } from "./data";

/* -------------------------------------------------------------------------- */
/*  Shared by every part of the appointment calendar: colour, motion, dates,  */
/*  formatting and labels. Retune motion or wording here, once.               */
/* -------------------------------------------------------------------------- */

/* ---------------------------------- Colour ---------------------------------- */

const TONES: Tone[] = ["blue", "cyan", "green", "orange", "violet", "yellow", "pink"];

/** A theme tone as a CSS colour. `pink` is a magenta (violet mixed with red), `red` the theme's destructive, `neutral` follows the text. */
export const tone = (t: Tone = "blue") =>
  t === "neutral"
    ? "color-mix(in oklab, var(--foreground) 40%, var(--card))"
    : t === "red"
      ? "var(--destructive)"
      : t === "pink"
        ? "color-mix(in oklab, var(--tone-violet-solid) 55%, var(--destructive))"
        : `var(--tone-${t}-solid)`;
// Mixed in oklab, not oklch: --card is achromatic, and an oklch mix drags the hue toward its arbitrary 0° (violet turned salmon).
/** A soft wash of the tone over the card. */
export const tint = (t: Tone = "blue", amount = 18) =>
  `color-mix(in oklab, ${tone(t)} ${t === "neutral" ? amount * 0.6 : amount}%, var(--card))`;
/** An appointment's fill. Yellow and green need less of the tone to read as softly as the rest. */
export const fill = (t: Tone = "blue") => tint(t, t === "yellow" ? 26 : t === "green" ? 22 : 20);
/** The darker edge: an appointment's bar, its selected ring and tone-coloured text (4.5:1 on its own fill). */
export const edge = (t: Tone = "blue") => `color-mix(in oklab, ${tone(t)} 62%, var(--foreground))`;
// Text-bearing fills (status bar, selected booking, avatar) use `solid`, not `tone`: the raw blue, violet, pink, red
// and cyan sit near 3:1 against either ink, so they are darkened (78% in oklab, like DEFAULT_ACCENT) to take white
// at >= 5.2:1 in both themes. Green, orange and yellow stay raw and take near-black (>= 5:1). Neutral is the text colour.
const LIGHT: Tone[] = ["yellow", "green", "orange"];
/** A tone as a fill that carries text; pair it with `inkOn`. */
export const solid = (t: Tone = "blue") =>
  t === "neutral" ? "var(--foreground)" : LIGHT.includes(t) ? tone(t) : `color-mix(in oklab, ${tone(t)} 78%, black)`;
/** Text on `solid(t)`. */
export const inkOn = (t: Tone = "blue") => (t === "neutral" ? "var(--background)" : LIGHT.includes(t) ? "#0A0A0A" : "#FFFFFF");
/**
 * White or near-black for any CSS colour. Hex is decided here (WCAG luminance, equal contrast at ~0.18); anything
 * else (a name, oklch(), color-mix()) is left to the browser through relative colour syntax: L >= 0.71 reads dark ink.
 */
export function ink(color: string) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
  if (!hex) return `oklch(from ${color} round(1.21 - l) 0 0)`;
  const n = parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#0A0A0A" : "#FFFFFF";
}
/** A stable tone for something that didn't bring one (a customer from a CRM export). */
export function toneFor(id: string, t?: Tone): Tone {
  if (t) return t;
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return TONES[Math.abs(h) % TONES.length];
}
export const initialsOf = (name: string, initials?: string) =>
  initials ??
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** The default accent: the theme's cyan, darkened until white reads on it at 4.5:1. */
export const DEFAULT_ACCENT = "color-mix(in oklab, var(--tone-cyan-solid) 80%, black)";
/** The root sets --ap-accent and --ap-accent-ink from the `accent` prop; accent surfaces read the vars. */
export const accentVars = (accent?: string) =>
  accent ? ({ "--ap-accent": accent, "--ap-accent-ink": ink(accent) } as Record<string, string>) : undefined;

/** Skip motion: reduced motion, a keyboard action (the root's [data-kbd]) or `motion={false}` ([data-still]). */
export const still = (el?: Element | null) =>
  !!el?.closest("[data-kbd],[data-still]") || matchMedia("(prefers-reduced-motion: reduce)").matches;

export const statusKind = (s?: StatusDef): StatusKind => s?.kind ?? "booked";

/* ---------------------------------- Motion ---------------------------------- */
// Literal strings so Tailwind sees them. These are the block's only curves: EASE for enter, exit and glides,
// TRAVEL for panels crossing the page. Never ease-in, never transition-all.

export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";
/** Press feedback for buttons and chips. Round or icon buttons of 40px or less use `pressSmall`. */
export const press =
  "transition-[scale,background-color,color,box-shadow,opacity] duration-150 ease-out active:not-disabled:scale-[0.97] motion-reduce:transition-[background-color,color,box-shadow,opacity]";
export const pressSmall =
  "transition-[scale,background-color,color,box-shadow,opacity] duration-150 ease-out active:not-disabled:scale-[0.95] motion-reduce:transition-[background-color,color,box-shadow,opacity]";
/** Popups grow from their trigger: 150ms in, 100ms out, and a closed part stays invisible. */
export const popup =
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:duration-100 data-closed:opacity-0 motion-reduce:transition-[opacity]";
/** A measured fold (Collapsible panel): 250ms open, 200ms close. */
export const fold =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-200 motion-reduce:transition-none";
/** An indicator that glides between tabs; no slide on first paint. */
export const glide =
  "transition-[left,width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-[activation-direction=none]:transition-none motion-reduce:transition-none";
/** A status or tone change: colour and opacity only, so it stays under reduced motion. */
export const hue = "transition-[background-color,color,box-shadow,opacity] duration-200 ease-out";
/** A panel crossing the page (sidebar, docked waitlist). */
export const travel = "duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none";

/* ----------------------------------- Dates ---------------------------------- */

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Same wall-clock time, `n` days later. */
export const shiftDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
/** First day of the week holding `d`, weeks starting on `weekStartsOn` (0 Sunday, 1 Monday, 6 Saturday). */
export const startOfWeek = (d: Date, weekStartsOn = 1) => addDays(startOfDay(d), -((d.getDay() - weekStartsOn + 7) % 7));
export const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();
export const at = (day: Date, minutes: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
export const minutesBetween = (a: Date, b: Date) => Math.round((+b - +a) / 60_000);

/** Side-by-side lanes for overlapping appointments in one column. */
export function lanes<T extends { id: string; start: Date; end: Date }>(items: T[]) {
  const sorted = [...items].sort((a, b) => +a.start - +b.start || +b.end - +a.end);
  const out = new Map<string, { lane: number; of: number }>();
  let cluster: T[] = [];
  let clusterEnd = 0;
  const flush = () => {
    const ends: number[] = [];
    const placed = cluster.map((e) => {
      let lane = ends.findIndex((end) => end <= +e.start);
      if (lane < 0) lane = ends.length;
      ends[lane] = +e.end;
      return [e.id, lane] as const;
    });
    for (const [id, lane] of placed) out.set(id, { lane, of: ends.length });
    cluster = [];
  };
  for (const e of sorted) {
    if (cluster.length && +e.start >= clusterEnd) flush();
    cluster.push(e);
    clusterEnd = Math.max(clusterEnd, +e.end);
  }
  if (cluster.length) flush();
  return out;
}

/* -------------------------------- Formatting -------------------------------- */

export type Format = ReturnType<typeof formatter>;

/**
 * Every date, time, duration and price the calendar prints, in one locale. The default locale is fixed (never
 * navigator.language) so the server and the browser render the same text.
 */
export function formatter(locale = "en-US", currency = "USD", hour12?: boolean) {
  const h12 = hour12 ?? new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ?? false;
  const date = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleString(locale, o);
  const clock = (d: Date) => date(d, { hour: "numeric", minute: "2-digit", hour12: h12 });
  const unit = (n: number, u: "minute" | "hour" | "day") =>
    new Intl.NumberFormat(locale, {
      style: "unit",
      unit: u,
      unitDisplay: "short",
    }).format(n);
  return {
    locale,
    hour12: h12,
    date,
    clock,
    /** "12:45", the meridiem left to the gutter or the range. */
    bare: (d: Date) =>
      h12
        ? `${String(d.getHours() % 12 || 12).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
        : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
    /** The locale's own day period ("PM", "오후"), empty on a 24-hour clock. */
    meridiem: (d: Date) =>
      h12
        ? (new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(d).find((p) => p.type === "dayPeriod")
            ?.value ?? "")
        : "",
    /** "12:45 PM – 1:45 PM". */
    range: (a: Date, b: Date) => `${clock(a)} – ${clock(b)}`,
    /** "60 min", "1 hr 15 min". */
    duration: (minutes: number) => {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return minutes < 60 || (h && m)
        ? [h ? unit(h, "hour") : "", m ? unit(m, "minute") : ""].filter(Boolean).join(" ")
        : unit(h, "hour");
    },
    /** "2 hr", "3 days": how long someone has waited. */
    ago: (from: Date, now: Date) => {
      const m = Math.max(1, Math.round((+now - +from) / 60_000));
      return m < 60 ? unit(m, "minute") : m < 1440 ? unit(Math.round(m / 60), "hour") : unit(Math.round(m / 1440), "day");
    },
    money: (n: number) => n.toLocaleString(locale, { style: "currency", currency }),
    number: (n: number, digits = 0) =>
      n.toLocaleString(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
  };
}

/* ---------------------------------- Labels ---------------------------------- */

/** Every UI string. Pass `labels` to translate or reword any of them; counts are functions so plurals translate. */
export const defaultLabels = {
  title: "Appointment",
  today: "Today",
  day: "Day",
  week: "Week",
  month: "Month",
  staff: "Staff",
  allStatuses: "All status",
  allStaff: "All staff",
  showAll: "Show all",
  addAppointment: "Add appointment",
  closed: "Closed",
  walkIn: "Walk-in",
  customer: "Customer",
  chooseCustomer: "Choose a customer",
  service: "Service",
  chooseService: "Choose a service",
  with: "with",
  notes: "Add a note for the session",
  repeat: "Repeat",
  status: "Status",
  starts: "Starts",
  ends: "Ends",
  save: "Save Appointment",
  saved: "Saved",
  close: "Close",
  discard: "Discard",
  newAppointment: "New appointment",
  last7Days: "Last 7 days",
  vsLastWeek: "vs last week",
  statTotal: "Total Appointment",
  statCompleted: "Completed",
  statNoShow: "No-Show Appointment",
  statWait: "Avg. waitlist time",
  waitlist: "Waitlist",
  addWaitlist: "Add waitlist",
  search: "Search",
  sort: "Sort",
  waiting: "Waiting",
  expired: "Expired",
  booked: "Booked",
  bookNow: "Book Now",
  rebook: "Find a slot",
  remove: "Remove",
  nobodyWaiting: "Nobody here.",
  autoFill: "Auto-fill from the waitlist",
  searchAppointments: "Search appointments",
  findPlaceholder: "Find a customer or service",
  undo: "Undo",
  noSlot: "No free slot in the next two weeks",
  nothingToFill: "Nothing to fill: the waitlist is empty or the week is full",
  cancelledToast: "Appointment canceled",
  savedToast: "Appointment saved",
  appointments: (n: number) => `${n} appointment${n === 1 ? "" : "s"}`,
  statusTitle: (status: string) => `Appointment ${status}`,
  bookedToast: (who: string, when: string) => `Booked ${who} · ${when}`,
  filled: (n: number) => `Booked ${n} from the waitlist`,
  weekly: (n: number) => `Booked ${n} weekly sessions`,
  clash: (staff: string, who: string, when: string) => `${staff} already has ${who} at ${when}.`,
  view: "View",
  previous: "Previous",
  next: "Next",
  showStats: "Show stats",
  hideStats: "Hide stats",
  hintTotal: "Booked in the last 7 days, cancellations left out.",
  hintCompleted: "Share of held appointments that were completed.",
  hintNoShow: "Share of held appointments nobody turned up for.",
  hintWait: "How long people waited for a slot, on average.",
  about: (title: string) => `About ${title}`,
  /** A change in percentage points, for the rate cards. */
  points: (n: string) => `${n} pp`,
  bookedToday: "Booked today",
  nothingToday: "Nothing booked today.",
  onShift: "On shift",
  onBreak: "On break",
  startBreak: "Start break",
  endBreak: "End break",
  gmt: (offset: string) => `GMT${offset}`,
  more: (n: number) => `+${n} more`,
  openDay: (day: string) => `${day}: open day`,
  noMatch: (q: string) => `No appointments match “${q}”.`,
  searchHint: "Type a name or a service. Enter opens the first match.",
  showWaitlist: "Show waitlist",
  hideWaitlist: "Hide waitlist",
  waitingCount: (n: number) => `${n} waiting`,
  signedInAs: (name: string) => `Signed in as ${name}`,
  shortcutsHelp: "Shortcuts: N new · T today · ← → move · / search · W waitlist",
  sortJoined: "Joined first",
  sortNewest: "Newest",
  sortSlot: "By slot",
  anyTime: "Any time",
  preferredSlot: "Preferred slot",
  optional: "optional",
  addToWaitlist: "Add to waitlist",
  noMatches: "No one matches your search.",
  waitlistStatus: "Waitlist status",
  moreFor: (name: string) => `More for ${name}`,
  removedToast: (who: string) => `Removed ${who} from the waitlist`,
  statusesSelected: (n: number) => `${n} statuses`,
  staffSelected: (n: number) => `${n} staff`,
  // The page shell (sidebar, menu buttons).
  mainNav: "Main",
  navigation: "Navigation",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  showSidebar: "Show sidebar",
  hideSidebar: "Hide sidebar",
  switchLocation: (name: string) => `${name}. Switch location`,
  locations: "Locations",
  newLocation: "New location",
  locationSettings: "Location settings",
  notifications: "Notifications",
  notificationsUnread: "Notifications, unread",
  inviteTitle: "Invite to this location",
  inviteHint: "Anyone with the link can book here.",
  inviteLink: "Invite link",
  copy: "Copy",
  copied: "Copied",
  linkCopied: "Link copied",
  searchSidebar: "Search the sidebar",
  clearSearch: "Clear search",
  noSidebarMatch: (q: string) => `No matches for “${q}”`,
  results: (n: number) => (n === 1 ? "1 result" : `${n} results`),
};
export type SchedulerLabels = typeof defaultLabels;

/* ----------------------------------- State ---------------------------------- */

/** Controlled when `value` is given, uncontrolled otherwise; `onChange` hears both. */
export function useControllable<T>(value: T | undefined, initial: T | (() => T), onChange?: (next: T) => void) {
  const [own, setOwn] = useState(initial);
  const current = value ?? own;
  const set = (next: T) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [current, set, setOwn] as const;
}
