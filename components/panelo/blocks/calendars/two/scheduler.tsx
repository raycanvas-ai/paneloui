"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  Clock,
  Info,
  Plus,
  Receipt,
  Search,
  StickyNote,
  Undo,
  User,
  Users,
} from "@keyline-icons/react";
import { Pause as PauseFill, Play as PlayFill, Sparkles as SparklesFill, Users as UsersFill } from "@keyline-icons/react/fill";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/panelo/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/panelo/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/panelo/ui/tooltip";
import { cn } from "@/components/panelo/lib/utils";

import { AppointmentCard, Avatar, type CardCtx } from "./appointment-card";
import * as sample from "./data";
import type {
  Appointment,
  ColorBy,
  Customer,
  HistoryEntry,
  Service,
  Staff,
  StatId,
  StatusDef,
  StatusKind,
  Tone,
  View,
  WaitlistEntry,
} from "./data";
import {
  addDays,
  at,
  DEFAULT_ACCENT,
  defaultLabels,
  edge,
  fill,
  focusRing,
  formatter,
  hue,
  ink,
  inkOn,
  lanes,
  minutesBetween,
  minutesOf,
  popup,
  press,
  pressSmall,
  sameDay,
  shiftDays,
  solid,
  startOfDay,
  startOfWeek,
  statusKind,
  still,
  tint,
  tone,
  toneFor,
  travel,
  useControllable,
  type Format,
  type SchedulerLabels,
} from "./lib";
import { tabOf, WaitlistPanel } from "./waitlist";

/* -------------------------------------------------------------------------- */
/*  Appointment calendar for a studio, salon or clinic.                        */
/*  - Day, Week, Month and Staff (a column per person) views.                 */
/*  - Filter by status and staff; stat cards with week-on-week trends.        */
/*  - Click a free slot (or "Add appointment", N) to book; click a booking    */
/*    to change its status or edit it. One popover, anchored to the booking.  */
/*  - A waitlist, docked on wide containers and an overlay on narrow ones:    */
/*    Book Now, or auto-fill every free slot, each with Undo.                 */
/*  Every list is a prop; it adapts to its own width (container queries).     */
/* -------------------------------------------------------------------------- */

export type { View } from "./data";

export type SchedulerProps = {
  statuses?: StatusDef[];
  staff?: Staff[];
  customers?: Customer[];
  services?: Service[];
  appointments?: Appointment[];
  defaultAppointments?: Appointment[];
  onAppointmentsChange?: (list: Appointment[]) => void;
  waitlist?: WaitlistEntry[];
  defaultWaitlist?: WaitlistEntry[];
  onWaitlistChange?: (list: WaitlistEntry[]) => void;
  view?: View;
  defaultView?: View;
  onViewChange?: (v: View) => void;
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (d: Date) => void;
  /** Which views the switcher offers, in order. One hides the switcher. */
  views?: View[];
  /** What an event's colour means. */
  colorBy?: ColorBy;
  /** Any CSS colour; primary buttons, today, the selection ring. */
  accent?: string;
  /** Fractional hours (8.5 = 8:30). Off-hours get a dot grid; booking and auto-fill stay inside. */
  openHours?: [number, number];
  /** Weekdays with no bookings (0 = Sunday). They drop out of the week view unless something is booked. */
  closedDays?: number[];
  /** The form's time step; a click on the grid snaps to twice that when it's under 30. */
  slotMinutes?: number;
  hourHeight?: number;
  weekStartsOn?: 0 | 1 | 6;
  locale?: string;
  currency?: string;
  hour12?: boolean;
  labels?: Partial<SchedulerLabels>;
  /** Which stat cards show, in order; [] hides the row and its toggle. */
  stats?: StatId[];
  /** Past bookings for the stat cards. */
  history?: HistoryEntry[];
  waitlistPanel?: "open" | "closed" | "off";
  /** Replaces a booking's text; position, colour, selection and its popover stay built in. */
  renderAppointment?: (
    a: Appointment,
    ctx: {
      status: StatusDef;
      service?: Service;
      staff?: Staff;
      customer?: Customer;
      minutes: number;
    },
  ) => ReactNode;
  /** New bookings: a save (every week of a repeat), Book Now and auto-fill (with the entry). */
  onBook?: (created: Appointment[], from?: WaitlistEntry) => void;
  /** Any change to a saved booking: an edit, a status, an Undo. */
  onUpdate?: (next: Appointment, prev: Appointment) => void;
  /** Bookings that went away (Undo of a booking). */
  onRemove?: (removed: Appointment[]) => void;
  /** The shell's menu / show-sidebar buttons, before the title. */
  headerStart?: ReactNode;
  /** Who's signed in: an avatar at the end of the header, with the shortcuts. */
  user?: { name: string; initials?: string };
  /** Pin "now" (tests, screenshots). Otherwise the real clock, read after mount. */
  now?: Date;
  /** Listen for N, T, arrows, / and W. Give it to one calendar per page. */
  shortcuts?: boolean;
  className?: string;
};

// The server renders this moment; the browser swaps in the real clock after mount, so hydration matches.
const SERVER_NOW = new Date(2026, 10, 24, 11, 30);
const ALL_VIEWS: View[] = ["day", "week", "month", "staff"];
const ALL_STATS: StatId[] = ["total", "completed", "no-show", "wait"];
const GUTTER = 50;
const HEAD = 52;
const RAIL = 35;
const DOCK = 360;
/** Bookings a month cell lists before "+n more". */
const MONTH_CHIPS = 2;
const MINUTE = 60_000;
/** A hairline per hour (the one linear-gradient the block allows: a rule, not a wash). */
const HOUR_LINES = "linear-gradient(to bottom, color-mix(in oklab, var(--border) 70%, transparent) 1px, transparent 1px)";
/** Off-hours and closed days: a flat dot grid. */
const DOTS: CSSProperties = {
  backgroundImage: "radial-gradient(circle, color-mix(in oklab, var(--foreground) 16%, transparent) 1px, transparent 1px)",
  backgroundSize: "9px 9px",
  backgroundColor: "color-mix(in oklab, var(--foreground) 2%, transparent)",
};
const ACCENT_TEXT = "text-[color-mix(in_oklab,var(--ap-accent)_70%,var(--foreground))]";
const outlineButton = cn(
  "h-[30px] shrink-0 cursor-pointer rounded-lg border border-border/70 bg-card text-[14px] leading-5 font-medium text-foreground/85 shadow-xs hover:bg-muted aria-expanded:bg-muted",
  press,
  focusRing,
);
const pad2 = (n: number) => String(n).padStart(2, "0");

export function Scheduler({
  statuses = sample.STATUSES,
  staff = sample.staff,
  customers = sample.customers,
  services = sample.services,
  appointments: appointmentsProp,
  defaultAppointments,
  onAppointmentsChange,
  waitlist: waitlistProp,
  defaultWaitlist,
  onWaitlistChange,
  view: viewProp,
  defaultView,
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  views = ALL_VIEWS,
  colorBy = "status",
  accent,
  openHours = [8, 20],
  closedDays = [0],
  slotMinutes = 15,
  hourHeight: H = 67,
  weekStartsOn = 1,
  locale,
  currency,
  hour12,
  labels: labelsProp,
  stats: statIds = ALL_STATS,
  history: historyProp,
  waitlistPanel = "closed",
  renderAppointment,
  onBook,
  onUpdate,
  onRemove,
  headerStart,
  user,
  now: nowProp,
  shortcuts = false,
  className,
}: SchedulerProps) {
  const L: SchedulerLabels = { ...defaultLabels, ...labelsProp };
  const fmt = useMemo(() => formatter(locale, currency, hour12), [locale, currency, hour12]);
  const [openH, closeH] = openHours;
  // A click books on a 30-minute grid by default; the form still steps in slotMinutes.
  const snap = slotMinutes < 30 ? slotMinutes * 2 : slotMinutes;

  /* -------------------------------- State -------------------------------- */

  const [clockNow, setClockNow] = useState<Date>(nowProp ?? SERVER_NOW);
  const [live, setLive] = useState(Boolean(nowProp));
  const now = nowProp ?? clockNow;
  const seed = nowProp ?? SERVER_NOW;

  const [appointments, setAppointments, setOwnAppointments] = useControllable(
    appointmentsProp,
    () => defaultAppointments ?? sample.sampleAppointments(seed),
    onAppointmentsChange,
  );
  const [waitlist, setWaitlist, setOwnWaitlist] = useControllable(
    waitlistProp,
    () => defaultWaitlist ?? sample.sampleWaitlist(seed),
    onWaitlistChange,
  );
  const [ownHistory, setOwnHistory] = useState(() => historyProp ?? sample.sampleHistory(seed));
  const history = historyProp ?? ownHistory;
  const [view, setView] = useControllable<View>(
    viewProp,
    defaultView && views.includes(defaultView) ? defaultView : views.includes("week") ? "week" : (views[0] ?? "week"),
    onViewChange,
  );
  const [focus, setFocus, setOwnFocus] = useControllable(dateProp, () => startOfDay(defaultDate ?? seed), onDateChange);

  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [staffFilter, setStaffFilter] = useState<string[]>([]);
  const [statsOpen, setStatsOpen] = useState(true);
  // The popover: `selected` outlives `popOpen` through the exit, then goes (with any draft) on complete.
  const [selected, setSelected] = useState<string | null>(null);
  const [popOpen, setPopOpen] = useState(false);
  const [draft, setDraft] = useState<Appointment | null>(null);
  const [statusOpen, setStatusOpen] = useState(true);
  // Docked (container >= 64rem) and overlay keep their own open state, so a page that opens the dock
  // doesn't cover a phone's calendar with the overlay.
  const [dockOpen, setDockOpen] = useState(waitlistPanel === "open");
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [flash, setFlash] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Where focus goes back to when a draft is discarded (its card leaves with it), and after the overlay closes.
  const opener = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const waitlistButton = useRef<HTMLButtonElement>(null);
  const flashTimer = useRef(0);
  const toasts = useToast();
  const toast = toasts.show;

  // Latest lists for handlers that run later (Undo, the waitlist's post-collapse Book Now).
  const apptRef = useRef(appointments);
  const waitRef = useRef(waitlist);
  const popOpenRef = useRef(popOpen);
  apptRef.current = appointments;
  waitRef.current = waitlist;
  popOpenRef.current = popOpen;
  const commitAppointments = (next: Appointment[]) => {
    apptRef.current = next;
    setAppointments(next);
  };
  const commitWaitlist = (next: WaitlistEntry[]) => {
    waitRef.current = next;
    setWaitlist(next);
  };

  // The real clock after mount (see SERVER_NOW); the sample studio moves with it so the demo week is this week.
  useEffect(() => {
    if (nowProp) return;
    const real = new Date();
    setClockNow(real);
    if (dateProp === undefined && !defaultDate) setOwnFocus(startOfDay(real));
    if (appointmentsProp === undefined && !defaultAppointments) setOwnAppointments(sample.sampleAppointments(real));
    if (waitlistProp === undefined && !defaultWaitlist) setOwnWaitlist(sample.sampleWaitlist(real));
    if (!historyProp) setOwnHistory(sample.sampleHistory(real));
    setLive(true);
    const timer = setInterval(() => setClockNow(new Date()), 30_000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowProp]);

  // Open with the opening hour's line flush under the sticky day header (its label hangs below the line).
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = openH * H;
  }, [view, openH, H]);

  // Docked or overlay: CSS lays it out (@5xl); this only decides which open state, inert and the close X apply.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(([e]) =>
      setDocked(e.contentRect.width >= 64 * parseFloat(getComputedStyle(document.documentElement).fontSize)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  /* ------------------------------- Lookups ------------------------------- */

  const staffById = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);
  const customerById = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);
  const statusById = useMemo(() => new Map(statuses.map((s) => [s.id, s])), [statuses]);
  const appointmentById = useMemo(() => new Map(appointments.map((a) => [a.id, a])), [appointments]);
  const kindOf = (a: Appointment) => statusKind(statusById.get(a.status));
  const toneOf = (a: Appointment): Tone =>
    colorBy === "service"
      ? toneFor(a.service, serviceById.get(a.service)?.tone)
      : colorBy === "staff"
        ? toneFor(a.staff, staffById.get(a.staff)?.tone)
        : (statusById.get(a.status)?.tone ?? "neutral");
  const nameOf = (id: string) => customerById.get(id)?.name ?? L.walkIn;
  const when = (d: Date) => `${fmt.date(d, { weekday: "short" })} ${fmt.clock(d)}`;

  /* ------------------------------- Derived ------------------------------- */

  const isClosed = (d: Date) => closedDays.includes(d.getDay());
  const weekStart = startOfWeek(focus, weekStartsOn);
  const shownStaff = staff.filter((s) => !staffFilter.length || staffFilter.includes(s.id));
  const visible = appointments.filter(
    (a) => (!statusFilter.length || statusFilter.includes(a.status)) && (!staffFilter.length || staffFilter.includes(a.staff)),
  );
  // The draft shows on the grid but never reaches `appointments` (or onAppointmentsChange).
  const onGrid = draft ? [...visible, draft] : visible;
  // A closed day drops out of the week unless something is booked on it.
  const days =
    view === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).filter(
          (d) => !isClosed(d) || onGrid.some((a) => sameDay(a.start, d) && kindOf(a) !== "cancelled"),
        )
      : [focus];
  const waiting = waitlist.filter((w) => tabOf(w, now) === "waiting").length;
  const panelShown = docked ? dockOpen : overlayOpen;

  /* -------------------------------- Slots -------------------------------- */

  const busy = (who: string, a: Date, b: Date, list: Appointment[]) =>
    list.some((x) => x.staff === who && kindOf(x) !== "cancelled" && +x.start < +b && +x.end > +a);
  const fits = (t: Date, end: Date) =>
    !isClosed(t) && sameDay(t, end) && minutesOf(t) >= openH * 60 && minutesOf(end) <= closeH * 60 && +t >= +now;
  const freeStaff = (t: Date, end: Date, who: string | undefined, list: Appointment[]) =>
    who
      ? busy(who, t, end, list)
        ? undefined
        : who
      : (shownStaff.length ? shownStaff : staff).find((s) => !busy(s.id, t, end, list))?.id;
  /** The first open slot of `minutes` for `who` (anyone shown when unset), from `from`, inside opening hours, skipping closed days. */
  const nextFree = (minutes: number, who: string | undefined, from: Date, list = apptRef.current) => {
    const day = startOfDay(from);
    let t = at(day, Math.ceil(minutesBetween(day, from) / snap) * snap);
    for (let i = 0; i < (14 * 1440) / snap; i++, t = new Date(+t + snap * MINUTE)) {
      const end = new Date(+t + minutes * MINUTE);
      if (!fits(t, end)) continue;
      const pick = freeStaff(t, end, who, list);
      if (pick) return { start: t, staff: pick, minutes };
    }
    return null;
  };
  /** A waitlist entry's own slot if it's still ahead and free, else the next free one. */
  const placeFor = (w: WaitlistEntry, list: Appointment[]): Appointment | null => {
    const minutes = serviceById.get(w.service)?.minutes ?? 60;
    let slot: { start: Date; staff: string; minutes: number } | null = null;
    if (w.start) {
      const end = w.end ?? new Date(+w.start + minutes * MINUTE);
      const pick = fits(w.start, end) ? freeStaff(w.start, end, w.staff, list) : undefined;
      if (pick)
        slot = {
          start: w.start,
          staff: pick,
          minutes: minutesBetween(w.start, end),
        };
    }
    slot ??= nextFree(minutes, w.staff, now, list);
    if (!slot) return null;
    return {
      id: `a-${w.id}-${Date.now().toString(36)}`,
      customer: w.customer,
      service: w.service,
      staff: slot.staff,
      start: slot.start,
      end: new Date(+slot.start + slot.minutes * MINUTE),
      status: statuses[0]?.id ?? "",
    };
  };

  /* ------------------------------- Actions ------------------------------- */

  const inView = (d: Date) =>
    view === "month"
      ? d.getMonth() === focus.getMonth() && d.getFullYear() === focus.getFullYear()
      : view === "week"
        ? +d >= +weekStart && +d < +addDays(weekStart, 7)
        : sameDay(d, focus);
  const reveal = (d: Date) => {
    if (!inView(d)) setFocus(startOfDay(d));
  };
  /** Brings a time into the grid's view, if it isn't already. */
  const scrollToTime = (d: Date) =>
    requestAnimationFrame(() => {
      const el = scroller.current;
      if (!el) return;
      const top = (minutesOf(d) / 60) * H;
      if (top < el.scrollTop || top > el.scrollTop + el.clientHeight - HEAD - H)
        el.scrollTo({
          top: Math.max(0, top - 2 * H),
          behavior: still(root.current) ? "auto" : "smooth",
        });
    });
  const page = (dir: -1 | 1) =>
    setFocus(
      view === "month"
        ? new Date(focus.getFullYear(), focus.getMonth() + dir, 1)
        : addDays(focus, view === "week" ? dir * 7 : dir),
    );
  const goToday = () => {
    setFocus(startOfDay(now));
    scrollToTime(now);
  };

  const pick = (a: Appointment) => {
    // Picking a booking while a draft is open discards the draft (the popover re-anchors, it never closes).
    if (draft && draft.id !== a.id) setDraft(null);
    reveal(a.start);
    setSelected(a.id);
    setPopOpen(true);
  };
  const closePopover = () => setPopOpen(false);
  const afterPopover = (open: boolean) => {
    if (open || popOpenRef.current) return;
    setSelected(null);
    setDraft(null);
  };
  const startDraft = (start: Date, minutes = 60, prefill: Partial<Appointment> = {}) => {
    const a: Appointment = {
      id: `new-${Date.now().toString(36)}`,
      customer: "",
      service: "",
      staff: prefill.staff ?? shownStaff[0]?.id ?? staff[0]?.id ?? "",
      start,
      end: new Date(+start + minutes * MINUTE),
      status: statuses[0]?.id ?? "",
      ...prefill,
    };
    const active = document.activeElement;
    opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
    setDraft(a);
    setSelected(a.id);
    setPopOpen(true);
    if (view === "month") {
      setView((["week", "day", "staff"] as View[]).find((v) => views.includes(v)) ?? view);
      setFocus(startOfDay(start));
    } else reveal(start);
  };
  const addAppointment = () => {
    const slot = nextFree(60, undefined, +focus > +now ? at(focus, openH * 60) : now);
    if (!slot) return toast({ message: L.noSlot });
    startDraft(slot.start, 60, { staff: slot.staff });
    scrollToTime(slot.start);
  };
  /** Lands new bookings: shows their day, scrolls to the first, and flashes each. */
  const land = (made: Appointment[]) => {
    reveal(made[0].start);
    scrollToTime(made[0].start);
    setFlash(made.map((a) => a.id));
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash([]), 1600);
  };
  /** Undo of a booking: removes it and frees its waitlist entry, if it came from one. */
  const unbook = (made: Appointment[], entries: string[] = []) => {
    const ids = new Set(made.map((a) => a.id));
    commitAppointments(apptRef.current.filter((a) => !ids.has(a.id)));
    if (entries.length)
      commitWaitlist(waitRef.current.map((w) => (entries.includes(w.id) ? { ...w, appointment: undefined } : w)));
    onRemove?.(made);
  };

  const save: CardCtx["save"] = (appt, repeatWeeks) => {
    const isNew = draft?.id === appt.id;
    const copies = Array.from({ length: Math.max(0, repeatWeeks - 1) }, (_, i) => ({
      ...appt,
      // Unique per save: repeating the same booking twice (or after an Undo) must not reuse ids.
      id: `${appt.id}-r${i + 1}-${Date.now().toString(36)}`,
      start: shiftDays(appt.start, 7 * (i + 1)),
      end: shiftDays(appt.end, 7 * (i + 1)),
    }));
    const prev = apptRef.current.find((a) => a.id === appt.id);
    if (isNew) {
      commitAppointments([...apptRef.current, appt, ...copies]);
      onBook?.([appt, ...copies]);
      // The saved booking takes the draft's id and place, so the popover leaves from it with no jump.
      setDraft(null);
      setPopOpen(false);
    } else {
      commitAppointments([...apptRef.current.map((a) => (a.id === appt.id ? appt : a)), ...copies]);
      if (prev) onUpdate?.(appt, prev);
      if (copies.length) onBook?.(copies);
    }
    reveal(appt.start);
    const made = isNew ? [appt, ...copies] : copies;
    if (copies.length) toast({ message: L.weekly(copies.length + 1), undo: () => unbook(made) });
    else if (isNew) toast({ message: L.savedToast, undo: () => unbook(made) });
  };
  const setStatus: CardCtx["setStatus"] = (id, status) => {
    const prev = apptRef.current.find((a) => a.id === id);
    if (!prev || prev.status === status) return;
    const next = { ...prev, status };
    commitAppointments(apptRef.current.map((a) => (a.id === id ? next : a)));
    onUpdate?.(next, prev);
    if (kindOf(next) === "cancelled" && kindOf(prev) !== "cancelled")
      toast({
        message: L.cancelledToast,
        // Undo reverses only this change, on whatever the list is by then.
        undo: () => {
          const cur = apptRef.current.find((a) => a.id === id);
          if (!cur || cur.status !== status) return;
          const back = { ...cur, status: prev.status };
          commitAppointments(apptRef.current.map((a) => (a.id === id ? back : a)));
          onUpdate?.(back, cur);
        },
      });
  };

  const bookFromWaitlist = (w: WaitlistEntry) => {
    const a = placeFor(w, apptRef.current);
    if (!a) return toast({ message: L.noSlot });
    commitAppointments([...apptRef.current, a]);
    commitWaitlist(waitRef.current.map((x) => (x.id === w.id ? { ...x, appointment: a.id } : x)));
    onBook?.([a], w);
    land([a]);
    toast({
      message: L.bookedToast(nameOf(w.customer), when(a.start)),
      undo: () => unbook([a], [w.id]),
    });
  };
  // Books everyone waiting into their slot (or the next free one), in the order they joined; one Undo puts it all back.
  const autoFill = () => {
    let list = apptRef.current;
    const made: Appointment[] = [];
    const from: WaitlistEntry[] = [];
    for (const w of waitRef.current.filter((x) => tabOf(x, now) === "waiting").sort((x, y) => +x.since - +y.since)) {
      const a = placeFor(w, list);
      if (!a) continue;
      list = [...list, a];
      made.push(a);
      from.push(w);
    }
    if (!made.length) return toast({ message: L.nothingToFill });
    commitAppointments(list);
    commitWaitlist(
      waitRef.current.map((x) => {
        const i = from.findIndex((w) => w.id === x.id);
        return i < 0 ? x : { ...x, appointment: made[i].id };
      }),
    );
    from.forEach((w, i) => onBook?.([made[i]], w));
    land(made);
    toast({
      message: L.filled(made.length),
      undo: () =>
        unbook(
          made,
          from.map((w) => w.id),
        ),
    });
  };
  const addToWaitlist = (w: { customer: string; service: string; start?: Date }) => {
    const minutes = serviceById.get(w.service)?.minutes ?? 60;
    commitWaitlist([
      ...waitRef.current,
      {
        id: `w-${Date.now().toString(36)}`,
        customer: w.customer,
        service: w.service,
        since: now,
        ...(w.start ? { start: w.start, end: new Date(+w.start + minutes * MINUTE) } : {}),
      },
    ]);
  };
  const removeFromWaitlist = (id: string) => {
    const index = waitRef.current.findIndex((w) => w.id === id);
    const gone = waitRef.current[index];
    if (!gone) return;
    commitWaitlist(waitRef.current.filter((w) => w.id !== id));
    toast({
      message: L.removedToast(nameOf(gone.customer)),
      undo: () => {
        if (waitRef.current.some((w) => w.id === id)) return;
        const next = [...waitRef.current];
        next.splice(Math.min(index, next.length), 0, gone);
        commitWaitlist(next);
      },
    });
  };
  const panel = useRef<HTMLDivElement>(null);
  /** The panel goes inert as it closes: focus inside it moves to the dock's waitlist button first. */
  const handBack = () => {
    if (panel.current?.contains(document.activeElement)) waitlistButton.current?.focus({ preventScroll: true });
  };
  const closeOverlay = () => {
    handBack();
    setOverlayOpen(false);
  };
  const toggleWaitlist = () => {
    if (docked) {
      if (dockOpen) handBack();
      return setDockOpen(!dockOpen);
    }
    if (overlayOpen) return closeOverlay();
    setOverlayOpen(true);
    // The overlay covers the calendar, so focus goes in with it (after it stops being inert).
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
  };

  // Keyboard: N new, T today, arrows page, / search, W waitlist. Never inside a field or a popup.
  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        el.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) ||
        el.closest('[role="dialog"],[role="menu"],[role="listbox"]')
      )
        return;
      const act: Record<string, (() => void) | undefined> = {
        n: addAppointment,
        t: goToday,
        ArrowLeft: () => page(-1),
        ArrowRight: () => page(1),
        "/": () => setSearchOpen(true),
        w: waitlistPanel === "off" ? undefined : toggleWaitlist,
      };
      const run = act[e.key] ?? act[e.key.toLowerCase()];
      if (!run) return;
      e.preventDefault();
      root.current?.setAttribute("data-kbd", "");
      run();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ------------------------------- Popover ------------------------------- */

  const current = selected
    ? draft?.id === selected
      ? { appt: draft, isDraft: true }
      : (() => {
          const a = appointments.find((x) => x.id === selected);
          return a ? { appt: a, isDraft: false } : null;
        })()
    : null;
  // While it leaves, the popover keeps showing what it showed (a saved draft would otherwise flip mid-exit).
  const frozen = useRef(current);
  if (popOpen && current) frozen.current = current;
  const shown = popOpen ? current : frozen.current;
  // The selected booking went away (an Undo, a controlled parent): close.
  useEffect(() => {
    if (popOpen && !current) setPopOpen(false);
  }, [popOpen, current]);

  const cardOf = () => (selected ? root.current?.querySelector<HTMLElement>(`[data-appt="${CSS.escape(selected)}"]`) : null);
  // One popover for the whole calendar, anchored to the selected booking by query, so a booking that
  // re-renders or moves keeps its popover and picking another just re-anchors it.
  const lastRect = useRef<DOMRect | null>(null);
  const anchor = useMemo(
    () => ({
      getBoundingClientRect: () => {
        const el = cardOf();
        if (el) lastRect.current = el.getBoundingClientRect();
        return lastRect.current ?? new DOMRect();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected],
  );

  const cardCtx: CardCtx = {
    statuses,
    staff,
    customers,
    services,
    appointments,
    staffById,
    customerById,
    serviceById,
    statusById,
    labels: L,
    fmt,
    slotMinutes,
    statusOpen,
    setStatusOpen,
    close: closePopover,
    save,
    setStatus,
  };
  const grid: GridCtx = {
    H,
    now,
    live,
    openH,
    closeH,
    snap,
    fmt,
    L,
    isClosed,
    selected: popOpen ? selected : null,
    draftId: draft?.id,
    flash,
    toneOf,
    kindOf,
    statusById,
    staffById,
    customerById,
    serviceById,
    renderAppointment,
    onPick: pick,
    onSlot: (day, minutes, who) => startDraft(at(day, minutes), 60, who ? { staff: who } : {}),
    popOpen: () => popOpenRef.current,
  };

  /* ------------------------------- Render ------------------------------- */

  const todays = appointments.filter((a) => sameDay(a.start, now) && kindOf(a) !== "cancelled" && kindOf(a) !== "no-show");
  const priced = services.some((s) => s.price !== undefined);
  const stats = useMemo(
    () => computeStats(history, now, statusById, fmt, L, statIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [history, now, statusById, fmt, statIds.join()],
  );
  const labelDay = view === "week" ? weekStart : focus;
  const viewNames: Record<View, string> = {
    day: L.day,
    week: L.week,
    month: L.month,
    staff: L.staff,
  };

  return (
    <div
      ref={root}
      // Keyboard actions are instant: a key sets data-kbd (every transition off), a pointer clears it.
      onKeyDownCapture={(e) => (e.currentTarget.dataset.kbd = "")}
      onPointerDownCapture={(e) => delete e.currentTarget.dataset.kbd}
      // Escape closes the waitlist overlay, unless a popup inside took it.
      onKeyDown={(e) => {
        if (e.key !== "Escape" || docked || !overlayOpen || e.defaultPrevented) return;
        if ((e.target as Element).closest('[role="menu"],[role="listbox"],[role="dialog"]')) return;
        closeOverlay();
      }}
      className={cn(
        "relative flex h-full min-h-0 bg-card font-sans text-foreground [&:dir(rtl)]:[--dir:-1] data-kbd:**:transition-none!",
        className,
      )}
      style={
        {
          "--ap-accent": accent ?? DEFAULT_ACCENT,
          "--ap-accent-ink": accent ? ink(accent) : "#FFFFFF",
        } as CSSProperties
      }
    >
      {/* The container (and its clip) sits one level in: container-type makes an element the containing block of
          fixed descendants, which would offset and clip the card popover where the popup renders in place (Base UI). */}
      <div className="@container/ap relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <div className="@container/main relative flex min-w-0 flex-1 flex-col">
          {/* ------------------------------ Header ------------------------------ */}
          <header className="flex h-[42px] shrink-0 items-center gap-2 ps-[23px] pe-[14px] pt-2">
            {headerStart}
            <h1 className="min-w-0 flex-1 truncate text-[21.5px] leading-7 font-semibold tracking-[-0.015em]">{L.title}</h1>
            {priced ? <RevenueChip items={todays} serviceById={serviceById} fmt={fmt} L={L} /> : null}
            <ShiftTimer L={L} />
            {user ? (
              <>
                <span aria-hidden className="mx-1 hidden h-8 w-px bg-border/70 @2xl/main:block" />
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={L.signedInAs(user.name)}
                    className={cn("cursor-pointer rounded-full", pressSmall, focusRing)}
                  >
                    <Avatar name={user.name} initials={user.initials} size={34} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className={cn(popup, "w-60")}>
                    <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                    {shortcuts ? (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-[12px] font-normal">{L.shortcutsHelp}</DropdownMenuLabel>
                      </>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : null}
          </header>

          {/* ------------------------------ Toolbar ------------------------------ */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 ps-[23px] pe-[17px] pt-[18px] pb-1">
            <button type="button" onClick={goToday} className={cn(outlineButton, "px-[9px]")}>
              {L.today}
            </button>
            <span className="ms-2.5 text-[15px] leading-5 whitespace-nowrap tabular-nums">
              <span className="font-semibold">
                {fmt.date(
                  labelDay,
                  view === "day" || view === "staff" ? { weekday: "short", day: "numeric", month: "short" } : { month: "short" },
                )}
              </span>{" "}
              <span className="text-foreground/75">{fmt.date(labelDay, { year: "numeric" })}</span>
            </span>
            <span className="ms-[7px] flex items-center gap-2">
              <RoundButton label={L.previous} onClick={() => page(-1)} icon={ChevronLeft} />
              <RoundButton label={L.next} onClick={() => page(1)} icon={ChevronRight} />
            </span>
            {/* Below 64rem (e.g. docked waitlist + sidebar at 1440) date and Add share row one; views and filters wrap below. */}
            <div className="order-last flex basis-full flex-wrap items-center gap-2 @5xl/main:order-none @5xl/main:basis-auto">
              <span aria-hidden className="mx-3 hidden h-6 w-px bg-border/70 @5xl/main:block" />
              {views.length > 1 ? (
                <ViewSwitch views={views} value={view} onChange={setView} names={viewNames} label={L.view} />
              ) : null}
              <FilterMenu
                label={
                  statusFilter.length === 1
                    ? (statusById.get(statusFilter[0])?.label ?? L.allStatuses)
                    : statusFilter.length
                      ? L.statusesSelected(statusFilter.length)
                      : L.allStatuses
                }
                icon={CircleCheck}
                options={statuses.map((s) => ({
                  id: s.id,
                  name: s.label,
                  tone: s.tone,
                }))}
                value={statusFilter}
                onChange={setStatusFilter}
                showAll={L.showAll}
              />
              <FilterMenu
                label={
                  staffFilter.length === 1
                    ? (staffById.get(staffFilter[0])?.name.split(" ")[0] ?? L.allStaff)
                    : staffFilter.length
                      ? L.staffSelected(staffFilter.length)
                      : L.allStaff
                }
                icon={User}
                options={staff.map((s) => ({
                  id: s.id,
                  name: s.name,
                  tone: toneFor(s.id, s.tone),
                }))}
                value={staffFilter}
                onChange={setStaffFilter}
                showAll={L.showAll}
              />
            </div>
            <div className="ms-auto flex items-center gap-3">
              <button
                ref={addButton}
                type="button"
                onClick={addAppointment}
                aria-haspopup="dialog"
                aria-label={L.addAppointment}
                className={cn(
                  "flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-(--ap-accent) text-[14.5px] leading-5 font-medium text-(--ap-accent-ink) shadow-xs hover:brightness-95 @[68rem]/main:ps-3.5 @[68rem]/main:pe-2",
                  press,
                  focusRing,
                )}
              >
                <Plus className="size-5 @[68rem]/main:hidden" aria-hidden />
                <span aria-hidden className="hidden whitespace-nowrap @[68rem]/main:inline">
                  {L.addAppointment}
                </span>
                {shortcuts ? (
                  <kbd
                    aria-hidden
                    className="hidden h-[22px] min-w-[24px] place-items-center rounded-md bg-current/15 px-1.5 font-sans text-[12px] leading-none font-medium @[68rem]/main:grid"
                  >
                    N
                  </kbd>
                ) : null}
              </button>
              {stats.length ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={statsOpen ? L.hideStats : L.showStats}
                      aria-expanded={statsOpen}
                      onClick={() => setStatsOpen(!statsOpen)}
                      className={cn(
                        "grid size-[34px] cursor-pointer place-items-center rounded-full bg-foreground/[0.045] text-foreground/60 hover:bg-foreground/[0.08] hover:text-foreground",
                        pressSmall,
                        focusRing,
                      )}
                    >
                      <ChevronUp
                        aria-hidden
                        className={cn(
                          "size-4 transition-[rotate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                          !statsOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className={popup}>
                    {statsOpen ? L.hideStats : L.showStats}
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </div>
          </div>

          {/* ------------------------------ Stats ------------------------------ */}
          {stats.length ? (
            <div
              className={cn(
                "grid shrink-0 transition-[grid-template-rows] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                statsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] duration-200",
              )}
            >
              <div className="overflow-hidden" inert={!statsOpen}>
                <div
                  className={cn(
                    "flex snap-x scroll-px-[23px] gap-3.5 overflow-x-auto px-[23px] pt-4 pb-5 [scrollbar-width:none] @3xl/main:grid @3xl/main:overflow-visible @3xl/main:pe-[17px]",
                    stats.length === 4
                      ? "@3xl/main:grid-cols-4"
                      : stats.length === 3
                        ? "@3xl/main:grid-cols-3"
                        : "@3xl/main:grid-cols-2",
                  )}
                >
                  {stats.map((s) => (
                    <StatCard key={s.id} stat={s} L={L} />
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* ------------------------------ Calendar ------------------------------ */}
          <div className="relative flex min-h-0 flex-1 border-t border-border/70">
            {view === "month" ? (
              <MonthGrid
                focus={focus}
                weekStartsOn={weekStartsOn}
                appointments={onGrid}
                grid={grid}
                onDay={(d) => (setFocus(d), setView(views.includes("day") ? "day" : view))}
              />
            ) : (
              <div ref={scroller} className="relative min-h-0 min-w-0 flex-1 overflow-auto [scrollbar-width:thin]">
                <TimeGrid
                  columns={
                    view === "staff"
                      ? shownStaff.map((s) => ({
                          key: s.id,
                          day: focus,
                          staff: s,
                          items: onGrid.filter((a) => a.staff === s.id && sameDay(a.start, focus)),
                        }))
                      : days.map((d) => ({
                          key: String(+d),
                          day: d,
                          items: onGrid.filter((a) => sameDay(a.start, d)),
                        }))
                  }
                  grid={grid}
                  minColumn={view === "week" ? 132 : view === "staff" ? 150 : 300}
                />
              </div>
            )}
          </div>

          {/* ------------------------------ Toast and dock ------------------------------ */}
          <div className="pointer-events-none absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-2 px-4">
            <ToastRegion toasts={toasts} undoLabel={L.undo} />
            <div
              className="pointer-events-auto flex items-center gap-0.5 rounded-xl px-1.5 py-1 text-background shadow-lg"
              style={{
                background: "color-mix(in oklab, var(--foreground) 92%, var(--ap-accent))",
              }}
            >
              <SearchPopover
                open={searchOpen}
                onOpenChange={setSearchOpen}
                appointments={appointments}
                kindOf={kindOf}
                customerById={customerById}
                serviceById={serviceById}
                fmt={fmt}
                L={L}
                onPick={(a) => (setSearchOpen(false), pick(a))}
              />
              {waitlistPanel !== "off" ? (
                <>
                  <span aria-hidden className="mx-1 h-5 w-px bg-background/20" />
                  <DockButton
                    buttonRef={waitlistButton}
                    label={`${L.waitlist} · ${L.waitingCount(waiting)}`}
                    pressed={panelShown}
                    onClick={toggleWaitlist}
                    icon={UsersFill}
                  />
                  <DockButton label={L.autoFill} onClick={autoFill} icon={SparklesFill} />
                </>
              ) : null}
            </div>
          </div>

          {/* The waitlist's edge handle, on the divider (docked widths only). */}
          {waitlistPanel !== "off" ? (
            <button
              type="button"
              aria-label={dockOpen ? L.hideWaitlist : L.showWaitlist}
              aria-expanded={dockOpen}
              onClick={() => (dockOpen && handBack(), setDockOpen(!dockOpen))}
              className={cn(
                // Named query: this sits inside @container/main, so a bare @5xl would measure the main column.
                "absolute end-0 top-[29px] z-40 hidden size-6 translate-x-[calc(var(--dir,1)*50%)] cursor-pointer place-items-center rounded-full border border-border/70 bg-card text-muted-foreground shadow-xs hover:text-foreground @5xl/ap:grid",
                pressSmall,
                focusRing,
              )}
            >
              <ChevronRight
                aria-hidden
                className={cn("size-3.5 transition-[rotate] rtl:-scale-x-100", travel, !dockOpen && "rotate-180")}
              />
            </button>
          ) : null}
        </div>

        {/* ------------------------------ Waitlist ------------------------------ */}
        {waitlistPanel !== "off" ? (
          <div
            className={cn(
              // Below 64rem an overlay that slides in from the end; from 64rem a docked column whose width folds to the rail.
              // Phones get the full width (a 360px sheet would leave a sliver of live calendar beside it).
              "absolute inset-y-0 end-0 z-30 w-full overflow-hidden border-s border-border/70 bg-card transition-[translate,width,visibility] @md/ap:w-[360px]",
              travel,
              // Exits run faster than entries: the overlay leaves in 200ms, the dock folds in 250ms.
              overlayOpen ? "shadow-lg" : "invisible translate-x-[calc(var(--dir,1)*100%)] duration-200",
              dockOpen ? "@5xl/ap:duration-300" : "@5xl/ap:duration-250",
              "@5xl/ap:visible @5xl/ap:relative @5xl/ap:z-auto @5xl/ap:w-(--wl) @5xl/ap:max-w-none @5xl/ap:shrink-0 @5xl/ap:translate-x-0 @5xl/ap:shadow-none",
            )}
            style={{ "--wl": `${dockOpen ? DOCK : RAIL}px` } as CSSProperties}
          >
            <div
              ref={panel}
              tabIndex={-1}
              inert={!panelShown}
              className="absolute inset-y-0 end-0 flex w-full flex-col outline-none @md/ap:w-[360px]"
            >
              <WaitlistPanel
                entries={waitlist}
                now={now}
                customers={customers}
                services={services}
                customerById={customerById}
                serviceById={serviceById}
                staffById={staffById}
                appointmentById={appointmentById}
                labels={L}
                fmt={fmt}
                onBook={bookFromWaitlist}
                onRemove={removeFromWaitlist}
                onAdd={addToWaitlist}
                onClose={docked ? undefined : closeOverlay}
                className="min-h-0 flex-1"
              />
            </div>
            {/* The folded dock: a rail with the count. */}
            <button
              type="button"
              inert={!docked || dockOpen}
              aria-label={`${L.showWaitlist}, ${L.waitingCount(waiting)}`}
              onClick={() => setDockOpen(true)}
              className={cn(
                "absolute inset-y-0 start-0 hidden w-[35px] cursor-pointer flex-col items-center bg-card pt-[64px] text-muted-foreground transition-opacity duration-150 ease-out hover:text-foreground @5xl/ap:flex",
                dockOpen ? "pointer-events-none opacity-0" : "opacity-100 delay-150",
                focusRing,
              )}
            >
              {waiting ? <span aria-hidden className="mb-2.5 size-1.5 rounded-full bg-destructive/85" /> : null}
              <span className="rotate-180 text-[13px] leading-none whitespace-nowrap [writing-mode:vertical-rl]">
                <span className="font-semibold text-foreground/80 tabular-nums">{waiting}</span> {L.waitlist}
              </span>
            </button>
          </div>
        ) : null}
      </div>

      {/* ------------------------------ The appointment popover ------------------------------ */}
      <Popover
        open={popOpen}
        presentation="auto"
        onOpenChange={(open, details?: { reason?: string; event?: Event; cancel?: () => void }) => {
          if (open) return;
          // A press on another booking re-anchors instead of closing (its click picks it). Cancel the close, or
          // the popup would still play its exit and then its entrance again (a blink). Focus leaving reports a
          // focusin on the new element (target) or a focusout (relatedTarget).
          const ev = details?.event;
          const target = ev?.type === "focusout" ? (ev as FocusEvent).relatedTarget : ev?.target;
          if (target instanceof Element && target.closest("[data-appt]") && root.current?.contains(target)) {
            details?.cancel?.();
            return;
          }
          closePopover();
        }}
        onOpenChangeComplete={afterPopover}
      >
        <PopoverContent
          anchor={anchor}
          side="end"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          // A new draft starts on its customer field, not the status bar.
          initialFocus={shown?.isDraft ? () => root.current?.querySelector<HTMLElement>("[data-initial]") ?? null : undefined}
          // A discarded draft takes its card with it: focus goes back to what opened it, else Add appointment.
          finalFocus={() => (draft ? null : cardOf()) ?? (opener.current?.isConnected ? opener.current : addButton.current)}
          aria-label={
            shown?.isDraft ? L.newAppointment : shown ? `${nameOf(shown.appt.customer)}, ${when(shown.appt.start)}` : undefined
          }
          className={cn(
            popup,
            "w-[373px] max-w-[calc(100vw-24px)] gap-0 overflow-hidden rounded-xl bg-card p-0 text-foreground shadow-lg ring-1 ring-border/70 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:scale-100!",
          )}
        >
          {shown ? <AppointmentCard key={shown.appt.id} appt={shown.appt} isDraft={shown.isDraft} ctx={cardCtx} /> : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}

/* ---------------------------------- Toolbar ---------------------------------- */

function RoundButton({ label, onClick, icon: I }: { label: string; onClick: () => void; icon: typeof ChevronLeft }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      // 20px to look at, 24px to hit.
      className={cn(
        "relative grid size-5 cursor-pointer place-items-center rounded-full border border-border/70 bg-card text-foreground/55 shadow-xs before:absolute before:-inset-0.5 hover:text-foreground",
        pressSmall,
        focusRing,
      )}
    >
      <I className="size-[11px] rtl:-scale-x-100" aria-hidden />
    </button>
  );
}

/** Day / Week / Month / Staff, with one measured pill that glides to the checked view (no slide on mount). */
function ViewSwitch({
  views,
  value,
  onChange,
  names,
  label,
}: {
  views: View[];
  value: View;
  onChange: (v: View) => void;
  names: Record<View, string>;
  label: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{
    x: number;
    w: number;
    ready: boolean;
  } | null>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelector<HTMLElement>(`[data-view="${value}"]`);
      if (b) setPill((p) => ({ x: b.offsetLeft, w: b.offsetWidth, ready: !!p }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);
  const step = (e: ReactKeyboardEvent, from: number) => {
    const back = getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const fwd = back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const d = e.key === fwd || e.key === "ArrowDown" ? 1 : e.key === back || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = views[(from + d + views.length) % views.length];
    onChange(next);
    list.current?.querySelector<HTMLElement>(`[data-view="${next}"]`)?.focus();
  };
  return (
    <div
      ref={list}
      role="radiogroup"
      aria-label={label}
      className="relative flex h-8 basis-full items-center rounded-[10px] bg-foreground/[0.045] p-[3px] @md/main:basis-auto"
    >
      {pill ? (
        <span
          aria-hidden
          // offsetLeft is physical, so the pill is placed from the physical left in both directions.
          className={cn(
            "absolute inset-y-[3px] left-0 rounded-lg bg-card shadow-xs ring-1 ring-border/50",
            pill.ready &&
              "transition-[translate,width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          )}
          style={{ width: pill.w, translate: `${pill.x}px 0` }}
        />
      ) : null}
      {views.map((v, i) => (
        <button
          key={v}
          type="button"
          role="radio"
          data-view={v}
          aria-checked={value === v}
          tabIndex={value === v ? 0 : -1}
          onClick={() => onChange(v)}
          onKeyDown={(e) => step(e, i)}
          className={cn(
            "relative h-full flex-1 cursor-pointer rounded-lg px-[13px] text-[14px] leading-4 font-medium transition-colors duration-150 ease-out",
            value === v ? ACCENT_TEXT : "text-foreground/55 hover:text-foreground/80",
            // A divider between two unchecked neighbours.
            i > 0 &&
              value !== v &&
              value !== views[i - 1] &&
              "before:absolute before:inset-y-2 before:start-0 before:w-px before:bg-foreground/10",
            focusRing,
          )}
        >
          {names[v]}
        </button>
      ))}
    </div>
  );
}

function FilterMenu({
  label,
  icon: I,
  options,
  value,
  onChange,
  showAll,
}: {
  label: string;
  icon: typeof User;
  options: { id: string; name: string; tone: Tone }[];
  value: string[];
  onChange: (v: string[]) => void;
  showAll: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          outlineButton,
          "flex items-center gap-2 ps-2.5 pe-2",
          value.length && "border-[color-mix(in_oklab,var(--ap-accent)_55%,var(--border))]",
        )}
      >
        <I className="size-4 text-foreground/55" aria-hidden />
        <span className="max-w-32 truncate">{label}</span>
        <ChevronDown className="size-3.5 text-foreground/45" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={cn(popup, "w-52")}>
        {options.map((o) => (
          <DropdownMenuCheckboxItem
            key={o.id}
            checked={value.includes(o.id)}
            closeOnSelect={false}
            onCheckedChange={(on) => onChange(on ? [...value, o.id] : value.filter((x) => x !== o.id))}
            className="gap-2"
          >
            <span aria-hidden className="size-2 rounded-[3px]" style={{ background: tone(o.tone) }} />
            {o.name}
          </DropdownMenuCheckboxItem>
        ))}
        {value.length ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onChange([])}>{showAll}</DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RevenueChip({
  items,
  serviceById,
  fmt,
  L,
}: {
  items: Appointment[];
  serviceById: Map<string, Service>;
  fmt: Format;
  L: SchedulerLabels;
}) {
  const rows = new Map<string, { name: string; count: number; sum: number }>();
  for (const a of items) {
    const s = serviceById.get(a.service);
    if (s?.price === undefined) continue;
    const row = rows.get(s.id) ?? { name: s.name, count: 0, sum: 0 };
    row.count++;
    row.sum += s.price;
    rows.set(s.id, row);
  }
  const total = [...rows.values()].reduce((n, r) => n + r.sum, 0);
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${L.bookedToday}: ${fmt.money(total)}`}
        className={cn(
          "hidden h-[34px] cursor-pointer items-center gap-2.5 rounded-lg bg-foreground/[0.045] ps-2.5 pe-2.5 text-[14px] font-medium text-foreground/75 tabular-nums hover:bg-foreground/[0.07] aria-expanded:bg-foreground/[0.07] @2xl/main:flex",
          press,
          focusRing,
        )}
      >
        <Receipt className="size-4 text-foreground/55" aria-hidden />
        {fmt.money(total)}
        <ChevronDown className="size-3.5 text-foreground/45" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className={cn(popup, "w-64 rounded-xl p-3 shadow-lg ring-1 ring-border/70")}>
        <p className="text-[12px] leading-4 font-medium text-muted-foreground">{L.bookedToday}</p>
        <p className="mt-0.5 text-[20px] leading-7 font-semibold tracking-[-0.01em] tabular-nums">{fmt.money(total)}</p>
        <ul className="mt-2.5 flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
          {[...rows.values()].map((r) => (
            <li key={r.name} className="flex items-center gap-2 text-[13px]">
              <span className="flex-1 truncate text-foreground/80">{r.name}</span>
              <span className="text-muted-foreground tabular-nums">×{fmt.number(r.count)}</span>
              <span className="w-16 text-end tabular-nums">{fmt.money(r.sum)}</span>
            </li>
          ))}
          {!rows.size ? <li className="text-[13px] text-muted-foreground">{L.nothingToday}</li> : null}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Time on shift since clock-in, with a break button. Starts 2h19m in. */
function ShiftTimer({ L }: { L: SchedulerLabels }) {
  // The clock is read only in effects and handlers, never while rendering, so the server render is stable.
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(0);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [pausedTotal, setPausedTotal] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    setStartedAt(t0 - (2 * 60 + 19) * MINUTE);
    setNowMs(t0);
    const t = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  const mins = startedAt === null ? 2 * 60 + 19 : Math.floor(Math.max(0, (pausedAt ?? nowMs) - startedAt - pausedTotal) / MINUTE);
  const toggle = () => {
    const t = Date.now();
    if (pausedAt) {
      setPausedTotal(pausedTotal + t - pausedAt);
      setPausedAt(null);
    } else setPausedAt(t);
    setNowMs(t);
  };
  const action = pausedAt ? L.endBreak : L.startBreak;
  return (
    <div className="hidden h-[34px] items-center gap-2 rounded-lg bg-foreground/[0.045] ps-2.5 pe-1 text-[14px] font-medium text-foreground/75 tabular-nums @2xl/main:flex">
      <Clock className="size-4 text-foreground/55" aria-hidden />
      <span role="timer" aria-label={`${pausedAt ? L.onBreak : L.onShift}: ${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`}>
        {`${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`}
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={action}
            aria-pressed={!!pausedAt}
            onClick={toggle}
            className={cn(
              "grid size-[26px] cursor-pointer place-items-center rounded-md bg-card text-foreground/80 shadow-xs ring-1 ring-border/50 hover:text-foreground",
              pressSmall,
              focusRing,
            )}
          >
            {pausedAt ? <PlayFill className="size-3.5" aria-hidden /> : <PauseFill className="size-3.5" aria-hidden />}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className={popup}>
          {action}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

/* ----------------------------------- Stats ----------------------------------- */

type Stat = {
  id: StatId;
  title: string;
  hint: string;
  value: Intl.NumberFormatPart[];
  change: string;
  /** Whether the change is good news; null when flat. */
  good: boolean | null;
};

function computeStats(
  history: HistoryEntry[],
  now: Date,
  statusById: Map<string, StatusDef>,
  fmt: Format,
  L: SchedulerLabels,
  ids: StatId[],
): Stat[] {
  const today = startOfDay(now);
  const kind = (h: HistoryEntry) => statusKind(statusById.get(h.status));
  const span = (from: number, to: number) =>
    history.filter((h) => +h.day >= +addDays(today, -to) && +h.day < +addDays(today, -from));
  const cur = span(0, 7);
  const prev = span(7, 14);
  const held = (list: HistoryEntry[]) => list.filter((h) => kind(h) !== "cancelled");
  const rate = (list: HistoryEntry[], k: StatusKind) =>
    held(list).length ? list.filter((h) => kind(h) === k).length / held(list).length : 0;
  const wait = (list: HistoryEntry[]) => {
    const w = list.flatMap((h) => (h.waitHours === undefined ? [] : [h.waitHours]));
    return w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0;
  };
  const pct = new Intl.NumberFormat(fmt.locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const signedPct = new Intl.NumberFormat(fmt.locale, {
    style: "percent",
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  });
  const signed = new Intl.NumberFormat(fmt.locale, {
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  });
  const hours = new Intl.NumberFormat(fmt.locale, {
    style: "unit",
    unit: "hour",
    unitDisplay: "short",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });
  /** A relative change for counts and averages, in points for rates. */
  const relative = (a: number, b: number, upIsGood: boolean) => {
    const d = b ? (a - b) / b : 0;
    const r = Math.round(d * 100);
    return {
      change: signedPct.format(r / 100),
      good: r === 0 ? null : r > 0 === upIsGood,
    };
  };
  const points = (a: number, b: number, upIsGood: boolean) => {
    const r = Math.round((a - b) * 100);
    return {
      change: L.points(signed.format(r)),
      good: r === 0 ? null : r > 0 === upIsGood,
    };
  };
  const all: Record<StatId, () => Stat> = {
    total: () => ({
      id: "total",
      title: L.statTotal,
      hint: L.hintTotal,
      value: new Intl.NumberFormat(fmt.locale).formatToParts(held(cur).length),
      ...relative(held(cur).length, held(prev).length, true),
    }),
    completed: () => ({
      id: "completed",
      title: L.statCompleted,
      hint: L.hintCompleted,
      value: pct.formatToParts(rate(cur, "completed")),
      ...points(rate(cur, "completed"), rate(prev, "completed"), true),
    }),
    "no-show": () => ({
      id: "no-show",
      title: L.statNoShow,
      hint: L.hintNoShow,
      value: pct.formatToParts(rate(cur, "no-show")),
      ...points(rate(cur, "no-show"), rate(prev, "no-show"), false),
    }),
    wait: () => ({
      id: "wait",
      title: L.statWait,
      hint: L.hintWait,
      value: hours.formatToParts(wait(cur)),
      ...relative(wait(cur), wait(prev), false),
    }),
  };
  return ids.map((id) => all[id]());
}

function StatCard({ stat: s, L }: { stat: Stat; L: SchedulerLabels }) {
  const t: Tone = s.good === false ? "pink" : "cyan";
  return (
    <div className="w-[250px] shrink-0 snap-start rounded-xl bg-card px-4 pt-3 pb-3 ring-1 ring-border/70 @container/stat @3xl/main:w-auto @3xl/main:min-w-0">
      <div className="flex items-center gap-1.5">
        <h3 className="truncate text-[12.5px] leading-4 font-semibold">{s.title}</h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={L.about(s.title)}
              className={cn(
                "relative grid size-4 shrink-0 cursor-help place-items-center rounded-full text-foreground/40 before:absolute before:-inset-1 hover:text-foreground/70",
                focusRing,
              )}
            >
              <Info className="size-3.5" aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className={cn(popup, "max-w-56")}>
            {s.hint}
          </TooltipContent>
        </Tooltip>
      </div>
      <p className="mt-1 text-[12px] leading-4 text-muted-foreground">{L.last7Days}</p>
      <div className="mt-[18px] flex items-end gap-2">
        {/* bdi: a sign or unit keeps its side of the number in right-to-left pages. */}
        <bdi className="shrink-0 text-[23px] leading-7 font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums">
          {s.value.map((p, i) => (
            <span key={i} className={p.type === "percentSign" || p.type === "unit" ? "text-[17px]" : undefined}>
              {p.value}
            </span>
          ))}
        </bdi>
        <span className="ms-auto mb-1 flex items-center gap-2 text-[12px] whitespace-nowrap text-muted-foreground">
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[11.5px] leading-4 font-semibold tabular-nums",
              s.good === null && "bg-muted text-muted-foreground",
            )}
            style={s.good === null ? undefined : { background: tint(t, 16), color: edge(t) }}
          >
            <bdi>{s.change}</bdi>
          </span>
          {/* A 4-up row at laptop widths leaves ~180px a card: the chip stays, its caption waits for room. */}
          <span className="hidden @[13.5rem]/stat:inline">{L.vsLastWeek}</span>
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------- Time grid ---------------------------------- */

type GridCtx = {
  H: number;
  now: Date;
  live: boolean;
  openH: number;
  closeH: number;
  snap: number;
  fmt: Format;
  L: SchedulerLabels;
  isClosed: (d: Date) => boolean;
  /** The booking whose popover is open. */
  selected: string | null;
  draftId?: string;
  flash: string[];
  toneOf: (a: Appointment) => Tone;
  kindOf: (a: Appointment) => StatusKind;
  statusById: Map<string, StatusDef>;
  staffById: Map<string, Staff>;
  customerById: Map<string, Customer>;
  serviceById: Map<string, Service>;
  renderAppointment?: SchedulerProps["renderAppointment"];
  onPick: (a: Appointment) => void;
  onSlot: (day: Date, minutes: number, staff?: string) => void;
  popOpen: () => boolean;
};
type Column = { key: string; day: Date; staff?: Staff; items: Appointment[] };

function TimeGrid({ columns, grid: g, minColumn }: { columns: Column[]; grid: GridCtx; minColumn: number }) {
  const { H, now, live, fmt, L } = g;
  const showNow = live && columns.some((c) => sameDay(c.day, now));
  // The browser's zone is only known after mount. Long offsets ("+5:30") go on a second line, like the hour labels.
  const offset = live ? zoneOffset(now) : "";
  const gmt = L.gmt(offset);
  return (
    <div style={{ minWidth: GUTTER + columns.length * minColumn }}>
      <div className="sticky top-0 z-20 flex border-b border-border/70 bg-card" style={{ height: HEAD }}>
        <div
          className="sticky start-0 z-10 flex shrink-0 items-center justify-end bg-card pe-1.5 text-end text-[11px] leading-[13px] text-muted-foreground"
          style={{ width: GUTTER }}
        >
          {offset.length > 2 ? (
            <span className="text-[10.5px]">
              {gmt.slice(0, gmt.length - offset.length)}
              <br />
              <bdi>{offset}</bdi>
            </span>
          ) : (
            <bdi>{gmt}</bdi>
          )}
        </div>
        {columns.map((c) => {
          const count = c.items.filter((a) => g.kindOf(a) !== "cancelled" && a.id !== g.draftId).length;
          if (c.staff) {
            const s = c.staff;
            return (
              <div key={c.key} className="flex min-w-0 flex-1 items-center gap-2.5 border-s border-border/70 ps-3">
                <Avatar name={s.name} initials={s.initials} tone={s.tone} id={s.id} size={26} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] leading-4 font-semibold">{s.name}</span>
                  <span className="block truncate text-[11.5px] leading-4 text-muted-foreground">{L.appointments(count)}</span>
                </span>
              </div>
            );
          }
          const isToday = live && sameDay(c.day, now);
          return (
            <div key={c.key} className="flex min-w-0 flex-1 items-center gap-1.5 ps-3">
              <span
                className={cn(
                  "grid h-[26px] min-w-[28px] place-items-center rounded-md px-1 text-[16.5px] leading-none font-semibold tabular-nums",
                  isToday && "bg-(--ap-accent) text-(--ap-accent-ink)",
                )}
              >
                {fmt.date(c.day, { day: "numeric" })}
              </span>
              <span className="min-w-0">
                <span className="block text-[11.5px] leading-[14px] font-bold tracking-[0.02em] uppercase">
                  {fmt.date(c.day, { weekday: "short" })}
                </span>
                <span className="block truncate text-[11.5px] leading-[14px] text-muted-foreground">
                  {g.isClosed(c.day) && !count ? L.closed : L.appointments(count)}
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="relative flex" style={{ height: 24 * H }}>
        <div aria-hidden className="sticky start-0 z-10 shrink-0 bg-card" style={{ width: GUTTER }}>
          {Array.from({ length: 23 }, (_, i) => i + 1).map((h) => {
            // The current time takes the place of the hour label it falls near.
            if (showNow && Math.abs(minutesOf(now) - h * 60) < 25) return null;
            const d = new Date(2000, 0, 1, h);
            return (
              <span
                key={h}
                // The opening hour's label hangs below its line: the grid opens scrolled flush to that line.
                className={cn(
                  "absolute end-[7px] text-end text-[11px] leading-[13px] text-muted-foreground tabular-nums",
                  h === g.openH ? "translate-y-1" : "-translate-y-1/2",
                )}
                style={{ top: h * H }}
              >
                {fmt.bare(d)}
                {fmt.hour12 ? (
                  <>
                    <br />
                    <span className="text-[9.5px]">{fmt.meridiem(d)}</span>
                  </>
                ) : null}
              </span>
            );
          })}
          {showNow ? (
            <span
              className="absolute end-[7px] -translate-y-1/2 text-[11px] font-semibold text-destructive tabular-nums"
              style={{ top: (minutesOf(now) / 60) * H }}
            >
              {fmt.bare(now)}
            </span>
          ) : null}
        </div>
        {columns.map((c, i) => (
          <GridColumn key={c.key} column={c} grid={g} first={i === 0} />
        ))}
        {showNow ? (
          <div
            aria-hidden
            className="pointer-events-none absolute end-0 z-[5] h-px bg-destructive/40"
            style={{ top: (minutesOf(now) / 60) * H, insetInlineStart: GUTTER }}
          />
        ) : null}
      </div>
    </div>
  );
}

function zoneOffset(now: Date) {
  const m = -now.getTimezoneOffset();
  return `${m >= 0 ? "+" : "−"}${Math.floor(Math.abs(m) / 60)}${m % 60 ? `:${pad2(Math.abs(m) % 60)}` : ""}`;
}

function GridColumn({ column: c, grid: g, first }: { column: Column; grid: GridCtx; first: boolean }) {
  const ghost = useRef<HTMLDivElement>(null);
  // A click that only dismissed the open popover doesn't also start a booking.
  const dismissing = useRef(false);
  const { H } = g;
  const closed = g.isClosed(c.day);
  const placed = lanes(c.items);
  const isToday = g.live && sameDay(c.day, g.now);
  const slotAt = (y: number) => {
    const m = Math.floor(((y / H) * 60) / g.snap) * g.snap;
    return m >= g.openH * 60 && m + g.snap <= g.closeH * 60 ? m : null;
  };
  const hide = () => {
    if (ghost.current) ghost.current.style.display = "none";
  };
  return (
    <div
      role="presentation"
      // The ghost slot follows a mouse or pen, set straight on the element: no render, no tween.
      onPointerMove={(e) => {
        const el = ghost.current;
        if (!el) return;
        const m = e.pointerType === "touch" || closed || e.target !== e.currentTarget ? null : slotAt(e.nativeEvent.offsetY);
        if (m === null) return hide();
        el.style.display = "";
        el.style.translate = `0 ${(m / 60) * H}px`;
        el.firstChild!.textContent = `+ ${g.fmt.clock(at(c.day, m))}`;
      }}
      onPointerLeave={hide}
      onPointerDown={() => (dismissing.current = g.popOpen())}
      onClick={(e) => {
        if (e.target !== e.currentTarget || closed || dismissing.current) return;
        const m = slotAt(e.nativeEvent.offsetY);
        if (m === null) return;
        hide();
        g.onSlot(c.day, m, c.staff?.id);
      }}
      className={cn("relative min-w-0 flex-1 border-s border-border/70", closed && "cursor-not-allowed")}
      style={{ backgroundImage: HOUR_LINES, backgroundSize: `100% ${H}px` }}
    >
      {closed ? (
        <div aria-hidden className="pointer-events-none absolute inset-0" style={DOTS} />
      ) : (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0" style={{ ...DOTS, height: g.openH * H }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0" style={{ ...DOTS, top: g.closeH * H }} />
        </>
      )}
      <div
        ref={ghost}
        aria-hidden
        className="pointer-events-none absolute inset-x-[3px] top-0 rounded-[5px] border border-dashed border-foreground/25 bg-foreground/[0.03] px-2 pt-1.5 text-[11.5px] leading-4 font-medium text-muted-foreground tabular-nums"
        style={{ display: "none", height: H - 3 }}
      >
        <span />
      </div>
      {c.items.map((a) => {
        const lane = placed.get(a.id) ?? { lane: 0, of: 1 };
        return (
          <EventCard
            key={a.id}
            appt={a}
            grid={g}
            style={{
              top: (minutesOf(a.start) / 60) * H + 1,
              height: Math.max(24, (minutesBetween(a.start, a.end) / 60) * H - 3),
              insetInlineStart: `calc(${(lane.lane / lane.of) * 100}% + 3px)`,
              width: `calc(${100 / lane.of}% - 5px)`,
            }}
          />
        );
      })}
      {isToday ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 z-10 h-[2px] bg-destructive/80"
          style={{ top: (minutesOf(g.now) / 60) * H - 1 }}
        >
          {/* Staff columns all share today: one dot, on the first. */}
          {!c.staff || first ? <span className="absolute -start-[3px] -top-[3px] size-2 rounded-full bg-destructive" /> : null}
        </div>
      ) : null}
    </div>
  );
}

function EventCard({ appt: a, grid: g, style }: { appt: Appointment; grid: GridCtx; style: CSSProperties }) {
  const status = g.statusById.get(a.status);
  const kind = g.kindOf(a);
  const t = g.toneOf(a);
  const isDraft = g.draftId === a.id;
  const selected = g.selected === a.id;
  const filled = selected && !isDraft;
  const customer = g.customerById.get(a.customer);
  const service = g.serviceById.get(a.service);
  const minutes = minutesBetween(a.start, a.end);
  const who = customer ? customer.name.split(" ")[0] : isDraft ? g.L.newAppointment : g.L.walkIn;
  return (
    <button
      type="button"
      data-appt={a.id}
      data-flash={g.flash.includes(a.id) ? "" : undefined}
      aria-haspopup="dialog"
      aria-expanded={selected}
      aria-label={[
        customer?.name ?? (isDraft ? g.L.newAppointment : g.L.walkIn),
        service?.name,
        `${g.fmt.date(a.start, { weekday: "long" })} ${g.fmt.range(a.start, a.end)}`,
        isDraft ? undefined : status?.label,
      ]
        .filter(Boolean)
        .join(", ")}
      onClick={() => g.onPick(a)}
      className={cn(
        hue,
        "absolute flex cursor-pointer flex-col overflow-clip rounded-[5px] ps-[9px] pe-1 text-start data-flash:starting:opacity-0",
        minutes >= 40 ? "pt-[6px]" : "justify-center",
        selected && "z-10 shadow-md",
        kind === "cancelled" && !selected && "opacity-55",
        isDraft && "border border-dashed border-(--ap-accent)",
        focusRing,
      )}
      style={{
        ...style,
        background: isDraft ? "color-mix(in oklab, var(--ap-accent) 12%, var(--card))" : filled ? solid(t) : fill(t),
        color: filled ? inkOn(t) : "var(--foreground)",
      }}
    >
      {/* The colour bar, inset with round ends; a selected booking is the colour. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-[3px] start-[3px] w-[2px] rounded-full transition-[background-color,opacity] duration-200 ease-out",
          filled && "opacity-0",
        )}
        style={{ background: isDraft ? "var(--ap-accent)" : tone(t) }}
      />
      {/* The label sticks below the day header while the rest of the booking is still in view. */}
      <span className="sticky flex w-full min-w-0 flex-col" style={{ top: HEAD + 4 }}>
        {g.renderAppointment && status ? (
          g.renderAppointment(a, {
            status,
            service,
            staff: g.staffById.get(a.staff),
            customer,
            minutes,
          })
        ) : (
          <>
            <span className={cn("max-w-full min-w-0 truncate text-[12.5px] leading-4", kind === "cancelled" && "line-through")}>
              <span className="tabular-nums">
                {g.fmt.bare(a.start)}-{g.fmt.bare(a.end)}
              </span>{" "}
              <span className="font-semibold">{who}</span>
            </span>
            {minutes >= 40 ? (
              <span
                className={cn(
                  "mt-[3px] max-w-full min-w-0 truncate text-[10.5px] leading-[13px] font-medium",
                  !filled && "opacity-75",
                )}
              >
                {service?.name ?? g.L.chooseService}
                {kind === "no-show" && status ? ` · ${status.label}` : ""}
              </span>
            ) : null}
          </>
        )}
      </span>
      {(a.notes || a.group) && minutes >= 60 ? (
        <span aria-hidden className="absolute end-1.5 bottom-1.5 flex items-center gap-1 opacity-60">
          {a.group ? <Users className="size-3" /> : null}
          {a.notes ? <StickyNote className="size-3" /> : null}
        </span>
      ) : null}
      {/* A booking that just landed (Book Now, auto-fill) flashes a ring: 200ms on, 1400ms off. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 ring-2 ring-(--ap-accent) ring-inset transition-opacity duration-[1400ms] ease-out in-data-flash:opacity-100 in-data-flash:duration-200"
      />
    </button>
  );
}

/* ---------------------------------- Month ---------------------------------- */

function MonthGrid({
  focus,
  weekStartsOn,
  appointments,
  grid: g,
  onDay,
}: {
  focus: Date;
  weekStartsOn: number;
  appointments: Appointment[];
  grid: GridCtx;
  onDay: (d: Date) => void;
}) {
  const start = startOfWeek(new Date(focus.getFullYear(), focus.getMonth(), 1), weekStartsOn);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const { fmt, L } = g;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto">
      <div className="grid shrink-0 grid-cols-7 border-b border-border/70">
        {cells.slice(0, 7).map((d) => (
          <span key={+d} className="truncate py-2.5 ps-3 text-[11.5px] font-bold tracking-[0.02em] text-foreground/70 uppercase">
            {fmt.date(d, { weekday: "short" })}
          </span>
        ))}
      </div>
      {/* Rows share the height and never grow: a cell shows two bookings, the rest go behind "+n more". Below
          @2xl/main a cell is ~55px wide, so bookings become tone dots and the day number opens the day. */}
      <div className="grid min-h-[540px] flex-1 grid-cols-7 grid-rows-[repeat(6,minmax(0,1fr))]">
        {cells.map((d) => {
          const list = appointments
            .filter((a) => sameDay(a.start, d) && g.kindOf(a) !== "cancelled")
            .sort((a, b) => +a.start - +b.start);
          const outside = d.getMonth() !== focus.getMonth();
          const closed = g.isClosed(d);
          const isToday = g.live && sameDay(d, g.now);
          const more = list.length - MONTH_CHIPS;
          return (
            <div
              key={+d}
              className="flex min-h-0 min-w-0 flex-col gap-0.5 overflow-hidden border-e border-b border-border/70 p-1.5 [&:nth-child(7n)]:border-e-0"
              style={outside || closed ? DOTS : undefined}
            >
              <div className="flex shrink-0 items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onDay(d)}
                  aria-label={L.openDay(
                    fmt.date(d, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    }),
                  )}
                  className={cn(
                    "relative grid h-6 min-w-6 cursor-pointer place-items-center rounded-md px-1 text-[12.5px] font-semibold tabular-nums",
                    isToday ? "bg-(--ap-accent) text-(--ap-accent-ink) hover:brightness-95" : "hover:bg-foreground/[0.06]",
                    outside && !isToday && "text-muted-foreground",
                    pressSmall,
                    focusRing,
                  )}
                >
                  {fmt.date(d, { day: "numeric" })}
                </button>
                {closed && !list.length ? (
                  <span className="hidden truncate pe-1 text-[11px] text-muted-foreground @2xl/main:inline">{L.closed}</span>
                ) : more > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onDay(d)}
                      className={cn(
                        "hidden h-6 cursor-pointer items-center rounded-md px-1.5 text-[11.5px] whitespace-nowrap text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground @2xl/main:flex",
                        focusRing,
                      )}
                    >
                      {L.more(more)}
                    </button>
                    <span className="pe-0.5 text-[11px] text-muted-foreground tabular-nums @2xl/main:hidden">
                      {fmt.number(list.length)}
                    </span>
                  </>
                ) : list.length ? (
                  <span className="pe-1 text-[11px] text-muted-foreground tabular-nums">{fmt.number(list.length)}</span>
                ) : null}
              </div>
              {list.length ? (
                <span aria-hidden className="flex flex-wrap gap-1 ps-1 pt-1 @2xl/main:hidden">
                  {list.slice(0, 6).map((a) => (
                    <span key={a.id} className="size-1.5 rounded-full" style={{ background: tone(g.toneOf(a)) }} />
                  ))}
                </span>
              ) : null}
              {list.slice(0, MONTH_CHIPS).map((a) => {
                const t = g.toneOf(a);
                const selected = g.selected === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    data-appt={a.id}
                    aria-haspopup="dialog"
                    aria-expanded={selected}
                    onClick={() => g.onPick(a)}
                    className={cn(
                      hue,
                      "hidden h-6 min-w-0 shrink-0 cursor-pointer items-center gap-1.5 rounded-e-[4px] border-s-2 px-1.5 text-start text-[11.5px] leading-4 @2xl/main:flex",
                      focusRing,
                    )}
                    style={{
                      borderInlineStartColor: selected ? solid(t) : tone(t),
                      background: selected ? solid(t) : fill(t),
                      color: selected ? inkOn(t) : undefined,
                    }}
                  >
                    <bdi className="shrink-0 tabular-nums">{fmt.clock(a.start)}</bdi>
                    <span className="min-w-0 truncate font-semibold">
                      {g.customerById.get(a.customer)?.name.split(" ")[0] ?? (a.id === g.draftId ? L.newAppointment : L.walkIn)}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- Dock ---------------------------------- */

function DockButton({
  label,
  onClick,
  icon: I,
  pressed,
  buttonRef,
}: {
  buttonRef?: Ref<HTMLButtonElement>;
  label: string;
  onClick: () => void;
  icon: typeof UsersFill;
  pressed?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-pressed={pressed}
          onClick={onClick}
          className={cn(
            "grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-background/10 aria-pressed:bg-background/15",
            pressSmall,
            focusRing,
          )}
        >
          <I className="size-[21px]" aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className={cn(popup, "data-instant:transition-none")}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function SearchPopover({
  open,
  onOpenChange,
  appointments,
  kindOf,
  customerById,
  serviceById,
  fmt,
  L,
  onPick,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  appointments: Appointment[];
  kindOf: (a: Appointment) => StatusKind;
  customerById: Map<string, Customer>;
  serviceById: Map<string, Service>;
  fmt: Format;
  L: SchedulerLabels;
  onPick: (a: Appointment) => void;
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLocaleLowerCase(fmt.locale);
  const results = query
    ? appointments
        .filter(
          (a) =>
            kindOf(a) !== "cancelled" &&
            `${customerById.get(a.customer)?.name ?? L.walkIn} ${serviceById.get(a.service)?.name ?? ""}`
              .toLocaleLowerCase(fmt.locale)
              .includes(query),
        )
        .sort((a, b) => +a.start - +b.start)
        .slice(0, 8)
    : [];
  return (
    <Popover open={open} onOpenChange={(o) => (onOpenChange(o), o || setQ(""))}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            aria-label={L.searchAppointments}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-background/10",
              pressSmall,
              focusRing,
            )}
          >
            <Search className="size-[21px] [&_*]:[stroke-width:2.2]" aria-hidden />
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" className={cn(popup, "data-instant:transition-none")}>
          {L.searchAppointments}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        side="top"
        sideOffset={12}
        className={cn(
          popup,
          "w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl bg-card p-0 shadow-lg ring-1 ring-border/70",
        )}
      >
        <label className="flex h-11 items-center gap-2.5 border-b border-border/70 px-3.5">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && results[0] && onPick(results[0])}
            placeholder={L.findPlaceholder}
            aria-label={L.searchAppointments}
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
        </label>
        {query ? (
          results.length ? (
            <ul className="max-h-72 overflow-y-auto p-1.5">
              {results.map((a) => {
                const c = customerById.get(a.customer);
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => onPick(a)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-start transition-colors duration-150 ease-out hover:bg-muted",
                        focusRing,
                      )}
                    >
                      <Avatar name={c?.name ?? L.walkIn} initials={c?.initials} tone={c?.tone} id={c?.id} size={26} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">{c?.name ?? L.walkIn}</span>
                        <span className="block truncate text-[12px] text-muted-foreground">
                          {serviceById.get(a.service)?.name} ·{" "}
                          {fmt.date(a.start, {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                          , {fmt.range(a.start, a.end)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-[13px] text-muted-foreground">{L.noMatch(q.trim())}</p>
          )
        ) : (
          <p className="px-4 py-4 text-[12.5px] text-muted-foreground">{L.searchHint}</p>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ---------------------------------- Toast ---------------------------------- */

type ToastInput = { message: string; undo?: () => void };
type Toasts = ReturnType<typeof useToast>;

/** One toast at a time: 6s, paused while hovered or focused; a toast replacing a visible one changes in place. */
function useToast() {
  const [current, setCurrent] = useState<(ToastInput & { id: number; leaving: boolean }) | null>(null);
  const timers = useRef<number[]>([]);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const leave = () => {
    clear();
    setCurrent((t) => (t ? { ...t, leaving: true } : t));
    timers.current.push(window.setTimeout(() => setCurrent(null), 160));
  };
  const arm = () => {
    clear();
    timers.current.push(window.setTimeout(leave, 6000));
  };
  const show = (input: ToastInput) => {
    setCurrent((prev) => ({
      ...input,
      id: prev && !prev.leaving ? prev.id : Date.now(),
      leaving: false,
    }));
    arm();
  };
  useEffect(() => clear, []);
  return { current, show, leave, arm, clear };
}

function ToastRegion({ toasts: t, undoLabel }: { toasts: Toasts; undoLabel: string }) {
  const c = t.current;
  return (
    // The live region is always there, so the first message is announced.
    <div role="status" aria-live="polite" className="flex justify-center">
      {c ? (
        <div
          key={c.id}
          onPointerEnter={t.clear}
          onPointerLeave={t.arm}
          onFocus={t.clear}
          onBlur={t.arm}
          className={cn(
            "pointer-events-auto flex max-w-[min(440px,100%)] items-center gap-3 rounded-xl bg-foreground py-1.5 ps-3.5 pe-1.5 text-[13px] text-background shadow-lg transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-3 starting:opacity-0 motion-reduce:transition-[opacity]",
            c.leaving && "translate-y-1.5 opacity-0 duration-150 ease-out",
            !c.undo && "pe-3.5",
          )}
        >
          <span className="min-w-0 flex-1 py-1">{c.message}</span>
          {c.undo ? (
            <button
              type="button"
              onClick={() => (c.undo!(), t.leave())}
              className={cn(
                "flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 font-semibold transition-colors duration-150 ease-out hover:bg-background/15",
                focusRing,
                "focus-visible:ring-offset-foreground",
              )}
            >
              <Undo className="size-3.5 rtl:-scale-x-100" aria-hidden />
              {undoLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
