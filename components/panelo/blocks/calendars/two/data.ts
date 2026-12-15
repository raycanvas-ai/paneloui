import type { ComponentType, SVGProps } from "react";
import { Dumbbell, Flower, HeartPulse, MusicNote, Accessibility, Sparkles } from "@keyline-icons/react/fill";

/* -------------------------------------------------------------------------- */
/*  Sample data for the appointment calendar: a small fitness studio. The week */
/*  is laid out around whichever week is current, so the demo is always live. */
/*  Every list is a prop: swap in your own statuses, staff, services,         */
/*  customers, appointments and waitlist.                                     */
/* -------------------------------------------------------------------------- */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** The theme's named tones. A named palette keeps dark mode and contrast automatic. */
export type Tone = "blue" | "cyan" | "green" | "orange" | "violet" | "yellow" | "pink" | "red" | "neutral";

/**
 * What a status means to the calendar. Behaviour keys off `kind`, never the id, so ids and labels are yours:
 * `cancelled` frees the slot and strikes the booking through, `no-show` leaves revenue, `completed` and `no-show`
 * feed the stat cards. Anything else is `booked`.
 */
export type StatusKind = "booked" | "completed" | "no-show" | "cancelled";
export type StatusDef = {
  id: string;
  label: string;
  tone: Tone;
  kind?: StatusKind;
};

export type Staff = { id: string; name: string; tone?: Tone; initials?: string };
export type Customer = {
  id: string;
  name: string;
  tone?: Tone;
  initials?: string;
  phone?: string;
  email?: string;
};
export type Service = {
  id: string;
  name: string;
  minutes: number;
  tone?: Tone;
  icon?: Icon;
  /** Leave it out and money disappears from the calendar. */
  price?: number;
};

export type Appointment = {
  id: string;
  /** Empty for a walk-in. */
  customer: string;
  service: string;
  staff: string;
  start: Date;
  end: Date;
  /** A StatusDef id. */
  status: string;
  notes?: string;
  /** A class with several people, shown with a group mark. */
  group?: boolean;
};

/**
 * Someone waiting for a slot: who, for what, with whom if they asked, since when, and the slot they asked for.
 * Its tab is derived: `appointment` set = Booked, the asked-for slot already past = Expired, otherwise Waiting.
 */
export type WaitlistEntry = {
  id: string;
  customer: string;
  service: string;
  staff?: string;
  since: Date;
  start?: Date;
  end?: Date;
  /** The booking made from it. */
  appointment?: string;
};

/** A past booking, for the stat cards: just the day and how it ended (a StatusDef id). */
export type HistoryEntry = { day: Date; status: string; waitHours?: number };

export type View = "day" | "week" | "month" | "staff";
export type ColorBy = "status" | "service" | "staff";
export type StatId = "total" | "completed" | "no-show" | "wait";

/** The six statuses of the booking flow, in the order the popover's chip grid shows them. The first is a new booking's. */
export const STATUSES: StatusDef[] = [
  { id: "new", label: "New", tone: "pink" },
  { id: "confirmed", label: "Confirmed", tone: "violet" },
  { id: "in-progress", label: "In progress", tone: "blue" },
  { id: "complete", label: "Complete", tone: "green", kind: "completed" },
  { id: "no-show", label: "No show", tone: "yellow", kind: "no-show" },
  { id: "canceled", label: "Canceled", tone: "red", kind: "cancelled" },
];

export const staff: Staff[] = [
  { id: "mia", name: "Mia Torres", tone: "pink" },
  { id: "leo", name: "Leo Grant", tone: "green" },
  { id: "ava", name: "Ava Lindholm", tone: "violet" },
  { id: "sam", name: "Sam Okoro", tone: "yellow" },
  { id: "zoe", name: "Zoe Hart", tone: "orange" },
];

export const services: Service[] = [
  { id: "yoga", name: "Vinyasa Yoga", minutes: 60, price: 32, tone: "violet", icon: Flower },
  { id: "pt", name: "Personal Training", minutes: 60, price: 65, tone: "green", icon: Dumbbell },
  { id: "zumba", name: "Zumba", minutes: 60, price: 28, tone: "yellow", icon: MusicNote },
  { id: "reformer", name: "Pilates Reformer", minutes: 45, price: 45, tone: "cyan", icon: Accessibility },
  { id: "mobility", name: "Mobility & Stretch", minutes: 45, price: 25, tone: "orange", icon: HeartPulse },
  { id: "intro", name: "Intro Package", minutes: 60, price: 99, tone: "pink", icon: Sparkles },
];

export const customers: Customer[] = (
  [
    ["zara", "Zara Malik", "red", "+62 822 3123 5532"],
    ["ravi", "Ravi Kumar", "orange", "+62 822 3123 5533"],
    ["liam", "Liam Torres", "blue", "+62 822 3123 5534"],
    ["kim", "Liam Kim", "violet", "+1 889 789 885"],
    ["noor", "Noor Haddad", "green", "+1 555 010 2231"],
    ["bruno", "Bruno Silva", "blue", "+1 555 010 4410"],
    ["clara", "Clara Weiss", "pink", "+1 555 010 7782"],
    ["dmitri", "Dmitri Volkov", "violet", "+1 555 010 3390"],
    ["elena", "Elena Rossi", "orange", "+1 555 010 1205"],
    ["farid", "Farid Nasser", "cyan", "+1 555 010 6618"],
    ["greta", "Greta Lund", "yellow", "+1 555 010 9054"],
    ["hugo", "Hugo Martin", "green", "+1 555 010 2876"],
    ["imani", "Imani Brooks", "violet", "+1 555 010 5523"],
    ["jonah", "Jonah Reed", "blue", "+1 555 010 8841"],
    ["keiko", "Keiko Mori", "pink", "+1 555 010 3317"],
    ["omar", "Omar Haddad", "cyan", "+1 555 010 7409"],
    ["lilia", "Lilia Novak", "yellow", "+1 555 010 6192"],
    ["savannah", "Savannah Cole", "green", "+1 555 010 4478"],
  ] as const
).map(([id, name, tone, phone]) => ({
  id,
  name,
  tone,
  phone,
  email: `${id}@fikri.studio`,
}));

/** Small seeded PRNG (mulberry32): the same history on every render, server and client alike. */
function random(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Monday 00:00 of the week holding `date`. */
export function mondayOf(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** A time `day` weekdays after Monday of `today`'s week, at a fractional `hour`. */
function weekday(today: Date, day: number, hour: number) {
  const d = mondayOf(today);
  d.setDate(d.getDate() + day);
  d.setMinutes(Math.round(hour * 60));
  return d;
}

/**
 * The studio's week around `today`. Statuses follow the clock: past bookings are Complete, the one running now is
 * In progress, the next 24 hours are Confirmed, later ones New. A few are pinned (a no-show, a cancellation).
 */
export function sampleAppointments(today: Date): Appointment[] {
  const now = +today;
  const list: [string, number, number, number, string, string, string, Partial<Appointment>?][] = [
    ["a1", 0, 10, 10.5, "savannah", "pt", "leo", { notes: "Knee rehab: no jumps." }],
    ["a2", 0, 12, 13, "lilia", "zumba", "sam"],
    ["a3", 0, 13, 14, "", "yoga", "zoe", { status: "no-show" }],
    ["a4", 0, 15, 17, "zara", "pt", "leo"],
    ["a5", 1, 8, 9, "elena", "yoga", "mia", { group: true, notes: "Bring her own mat." }],
    ["a6", 1, 9, 9.75, "farid", "yoga", "ava"],
    ["a7", 1, 10, 10.75, "greta", "yoga", "mia", { notes: "First class after surgery." }],
    ["a8", 1, 10.75, 12, "hugo", "zumba", "mia"],
    [
      "a9",
      1,
      12.75,
      13.75,
      "ravi",
      "pt",
      "leo",
      { notes: "Transformative training for optimal wellness for body, mind & spirit." },
    ],
    ["a10", 1, 14, 15.25, "omar", "zumba", "mia"],
    ["a11", 2, 9.5, 10.5, "keiko", "yoga", "ava"],
    ["a12", 2, 12, 13, "imani", "intro", "ava", { status: "canceled" }],
    ["a13", 2, 13.5, 14.75, "clara", "pt", "ava"],
    ["a14", 2, 14.75, 15.75, "liam", "yoga", "zoe"],
    ["a15", 2, 17, 18, "", "pt", "mia"],
    ["a16", 3, 9, 9.75, "elena", "yoga", "mia"],
    ["a17", 3, 9.75, 11, "dmitri", "reformer", "mia"],
    ["a18", 3, 16, 16.75, "clara", "mobility", "sam"],
    ["a19", 4, 14, 15, "noor", "pt", "leo"],
    ["a20", 9, 10, 11, "bruno", "reformer", "zoe"],
    ["a21", -3, 11, 12, "imani", "yoga", "ava"],
  ];
  return list.map(([id, day, from, to, customer, service, who, extra]) => {
    const start = weekday(today, day, from);
    const end = weekday(today, day, to);
    const status = +end < now ? "complete" : +start <= now ? "in-progress" : +start - now < 24 * 3_600_000 ? "confirmed" : "new";
    return { id, customer, service, staff: who, start, end, status, ...extra };
  });
}

/** Seven people on the waitlist: four waiting for a slot this week, two whose slot has passed, one already booked. */
export function sampleWaitlist(today: Date): WaitlistEntry[] {
  const ago = (h: number) => new Date(+today - h * 3_600_000);
  const slot = (dayFromToday: number, hour: number, minutes: number) => {
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayFromToday, 0, hour * 60);
    return { start, end: new Date(+start + minutes * 60_000) };
  };
  return [
    { id: "w1", customer: "zara", service: "zumba", since: ago(0.5), ...slot(1, 12.75, 60) },
    { id: "w2", customer: "ravi", service: "pt", staff: "leo", since: ago(1.2), ...slot(1, 15.5, 60) },
    { id: "w3", customer: "liam", service: "yoga", since: ago(2), ...slot(2, 11, 60) },
    { id: "w4", customer: "kim", service: "reformer", since: ago(3.5), ...slot(3, 12.75, 45) },
    { id: "w5", customer: "keiko", service: "mobility", since: ago(30), ...slot(-1, 9, 45) },
    { id: "w6", customer: "hugo", service: "pt", since: ago(52), ...slot(-2, 17, 60) },
    { id: "w7", customer: "noor", service: "pt", staff: "leo", since: ago(20), appointment: "a19" },
  ];
}

/** Two weeks of past bookings for the stat cards: about twenty a day, mostly completed. */
export function sampleHistory(today: Date): HistoryEntry[] {
  const rand = random(31);
  const out: HistoryEntry[] = [];
  for (let back = 1; back <= 14; back++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    // The recent week was busier and kept people waiting less, so the trends say something.
    const recent = back <= 7;
    const count = Math.round((recent ? 20 : 18) + rand() * 4 - 2);
    for (let i = 0; i < count; i++) {
      const roll = rand();
      const status = roll < (recent ? 0.07 : 0.06) ? "no-show" : roll < 0.12 ? "canceled" : "complete";
      out.push({ day, status, waitHours: rand() < 0.3 ? (recent ? 1 : 1.2) + rand() * 1.1 : undefined });
    }
  }
  return out;
}
