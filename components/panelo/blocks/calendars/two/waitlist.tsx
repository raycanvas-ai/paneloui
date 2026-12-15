"use client";

import { useId, useMemo, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, CalendarCheck, ChevronDown, Clock, Inbox, MoreHorizontal, Search, X } from "@keyline-icons/react";
import { Sparkles } from "@keyline-icons/react/fill";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/panelo/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/panelo/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/panelo/ui/select";
import { cn } from "@/components/panelo/lib/utils";

import { Avatar } from "./appointment-card";
import type { Appointment, Customer, Service, Staff, WaitlistEntry } from "./data";
import { focusRing, glide, popup, press, pressSmall, still, type Format, type SchedulerLabels } from "./lib";

/* -------------------------------------------------------------------------- */
/*  The waitlist: who is waiting for a slot, in three derived tabs (Waiting,  */
/*  Expired, Booked), searchable and sortable. Book Now collapses the card,   */
/*  then hands the entry to the Scheduler, which finds the slot. It fills its */
/*  parent's height; the parent sets the width.                               */
/* -------------------------------------------------------------------------- */

export type WaitlistTab = "waiting" | "expired" | "booked";
const TABS: WaitlistTab[] = ["waiting", "expired", "booked"];

/** Booked once it has a booking, expired once the slot it asked for has passed, waiting otherwise. */
export const tabOf = (w: WaitlistEntry, now: Date): WaitlistTab => {
  if (w.appointment) return "booked";
  const last = w.end ?? w.start;
  return last && +last < +now ? "expired" : "waiting";
};

type Sort = "joined" | "newest" | "slot";
const sorters: Record<Sort, (a: WaitlistEntry, b: WaitlistEntry) => number> = {
  joined: (a, b) => +a.since - +b.since,
  newest: (a, b) => +b.since - +a.since,
  // Entries without a slot go last.
  slot: (a, b) => (a.start ? +a.start : Infinity) - (b.start ? +b.start : Infinity) || +a.since - +b.since,
};

const outline = "bg-card text-foreground shadow-xs ring-1 ring-border/70 hover:bg-muted aria-expanded:bg-muted";

export function WaitlistPanel({
  entries,
  now,
  customers,
  services,
  customerById,
  serviceById,
  staffById,
  appointmentById,
  labels,
  fmt,
  onBook,
  onRemove,
  onAdd,
  onClose,
  className,
}: {
  entries: WaitlistEntry[];
  now: Date;
  customers: Customer[];
  services: Service[];
  customerById: Map<string, Customer>;
  serviceById: Map<string, Service>;
  staffById: Map<string, Staff>;
  /** Resolves a Booked entry's `appointment`, so its card shows the booked slot. */
  appointmentById?: Map<string, Appointment>;
  labels: SchedulerLabels;
  fmt: Format;
  onBook: (w: WaitlistEntry) => void;
  onRemove: (id: string) => void;
  onAdd: (w: { customer: string; service: string; start?: Date }) => void;
  onClose?: () => void;
  className?: string;
}) {
  const l = labels;
  const [tab, setTab] = useState<WaitlistTab>("waiting");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("slot");

  const byTab = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(fmt.locale);
    const out: Record<WaitlistTab, WaitlistEntry[]> = {
      waiting: [],
      expired: [],
      booked: [],
    };
    for (const w of entries) {
      if (q) {
        const c = customerById.get(w.customer);
        const hay = [c?.name, c?.phone, c?.email, serviceById.get(w.service)?.name].join(" ").toLocaleLowerCase(fmt.locale);
        if (!hay.includes(q)) continue;
      }
      out[tabOf(w, now)].push(w);
    }
    for (const t of TABS) out[t].sort(sorters[sort]);
    return out;
  }, [entries, now, query, sort, customerById, serviceById, fmt.locale]);

  const SORTS: [Sort, string][] = [
    ["slot", l.sortSlot],
    ["joined", l.sortJoined],
    ["newest", l.sortNewest],
  ];

  // Book Now: collapse the card (200ms), then hand over. flushSync commits the Scheduler's update before the
  // collapse is undone, so a booked card never flashes back; if nothing changed (no free slot) it reappears.
  const book = (w: WaitlistEntry, e: MouseEvent<HTMLButtonElement>) => {
    const li = e.currentTarget.closest("li");
    if (!li || li.dataset.leaving !== undefined) return;
    if (still(li)) return onBook(w);
    li.dataset.leaving = "";
    li.style.overflow = "hidden";
    const anim = li.animate(
      [
        {
          opacity: 1,
          height: `${li.offsetHeight}px`,
          paddingTop: getComputedStyle(li).paddingTop,
        },
        { opacity: 0, offset: 0.6 },
        { opacity: 0, height: "0px", paddingTop: "0px" },
      ],
      {
        duration: 200,
        easing: "cubic-bezier(0.23,1,0.32,1)",
        fill: "forwards",
      },
    );
    anim.finished
      .then(() => flushSync(() => onBook(w)))
      .finally(() => {
        if (!li.isConnected) return;
        anim.cancel();
        li.style.overflow = "";
        delete li.dataset.leaving;
      });
  };

  return (
    <aside aria-label={l.waitlist} className={cn("flex h-full min-h-0 flex-col bg-card", className)}>
      {/* Same box as the Scheduler's title row (h-[42px] pt-2), so both titles share a centre line. */}
      <div className="flex h-[42px] shrink-0 items-center gap-2 px-4 pt-2">
        <h2 className="flex-1 truncate text-[17px] leading-6 font-semibold tracking-[-0.01em]">{l.waitlist}</h2>
        <AddWaitlist customers={customers} services={services} labels={l} onAdd={onAdd} />
        {onClose ? (
          <button
            type="button"
            aria-label={l.close}
            onClick={onClose}
            className={cn(
              "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground",
              pressSmall,
              focusRing,
            )}
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2 px-4 pt-4">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{l.search}</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={l.search}
            className={cn(
              "h-9 w-full rounded-lg bg-muted ps-9 pe-3 text-sm placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden",
              focusRing,
            )}
          />
        </label>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg ps-3 pe-2.5 text-sm font-medium",
              outline,
              press,
              focusRing,
            )}
          >
            {l.sort}
            <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={cn(popup, "w-44")}>
            <DropdownMenuLabel>{l.sort}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as Sort)}>
              {SORTS.map(([id, name]) => (
                <DropdownMenuRadioItem key={id} value={id}>
                  {name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Tabs value={tab} onValueChange={(v) => v && setTab(v as WaitlistTab)} className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-border/70 px-4 pt-2">
          <TabsList aria-label={l.waitlistStatus} className="relative -mb-px flex gap-5">
            {TABS.map((t) => (
              <TabsTab
                key={t}
                value={t}
                className="group/tab flex h-10 cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-selected:text-foreground"
              >
                {l[t]}
                <span className="grid h-5 min-w-5 place-items-center rounded-[5px] px-1 text-[12px] leading-4 tabular-nums transition-colors duration-150 ease-out group-data-selected/tab:bg-foreground group-data-selected/tab:text-background">
                  {byTab[t].length}
                </span>
              </TabsTab>
            ))}
            <TabsIndicator
              className={cn(
                glide,
                "absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) rounded-full bg-foreground",
              )}
            />
          </TabsList>
        </div>

        {/* Panels swap instantly, each with its own scroll; the underline is the only motion. */}
        {TABS.map((t) => (
          <TabsPanel key={t} value={t} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 outline-none [scrollbar-width:thin]">
            {byTab[t].length ? (
              <ul>
                {byTab[t].map((w) => (
                  // Spaced with padding, not gap, so the collapse ends flush.
                  <li key={w.id} className="pt-3">
                    <WaitlistCard
                      w={w}
                      tab={t}
                      customer={customerById.get(w.customer)}
                      service={serviceById.get(w.service)}
                      staff={w.staff ? staffById.get(w.staff) : undefined}
                      booked={w.appointment ? appointmentById?.get(w.appointment) : undefined}
                      labels={l}
                      fmt={fmt}
                      onBook={(e) => book(w, e)}
                      onRemove={() => onRemove(w.id)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
                <Inbox aria-hidden className="size-5 text-muted-foreground" />
                <p className="text-[13.5px] text-muted-foreground">{query.trim() ? l.noMatches : l.nobodyWaiting}</p>
              </div>
            )}
          </TabsPanel>
        ))}
      </Tabs>
    </aside>
  );
}

function WaitlistCard({
  w,
  tab,
  customer: c,
  service: s,
  staff,
  booked,
  labels: l,
  fmt,
  onBook,
  onRemove,
}: {
  w: WaitlistEntry;
  tab: WaitlistTab;
  customer?: Customer;
  service?: Service;
  staff?: Staff;
  booked?: Appointment;
  labels: SchedulerLabels;
  fmt: Format;
  onBook: (e: MouseEvent<HTMLButtonElement>) => void;
  onRemove: () => void;
}) {
  const name = c?.name ?? l.walkIn;
  // A booked entry shows the slot it landed in, which Book Now may have moved from the one asked for.
  const start = booked?.start ?? w.start;
  const end = booked?.end ?? w.end ?? (w.start && s ? new Date(+w.start + s.minutes * 60_000) : undefined);
  const day = (d: Date) => fmt.date(d, { weekday: "short", day: "numeric" });
  const ServiceIcon = s?.icon ?? Sparkles;
  return (
    <article className="rounded-xl bg-card p-4 ring-1 ring-border/70">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{name}</h3>
          {c?.phone || c?.email ? (
            <p className="mt-0.5 truncate text-[12.5px] leading-4 text-muted-foreground">
              {c.phone ? <bdi dir="ltr">{c.phone}</bdi> : null}
              {c.phone && c.email ? " · " : null}
              {c.email}
            </p>
          ) : null}
        </div>
        <Avatar name={name} id={c?.id} initials={c?.initials} tone={c?.tone} size={28} />
      </div>

      <div className="mt-3 divide-y divide-border/70 border-y border-border/70 text-[13px] leading-5">
        <p className={cn("flex items-center gap-2 py-2.5 tabular-nums", tab === "expired" && "text-muted-foreground")}>
          <Clock aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          {start ? (
            <span className="flex min-w-0 flex-wrap items-center gap-x-1.5">
              <span>{day(start)}</span>
              <span aria-hidden className="text-muted-foreground">
                ·
              </span>
              <bdi>{fmt.clock(start)}</bdi>
              {end ? (
                <>
                  <ArrowRight aria-hidden className="size-3.5 text-muted-foreground rtl:-scale-x-100" />
                  <span className="sr-only">–</span>
                  <bdi>{fmt.clock(end)}</bdi>
                </>
              ) : null}
            </span>
          ) : (
            <span>{l.anyTime}</span>
          )}
        </p>
        <p className="flex items-center gap-2 py-2.5">
          <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-[5px] bg-foreground text-background">
            <ServiceIcon className="size-3" />
          </span>
          <span className="min-w-0 truncate">
            {s?.name}
            {s ? <span className="text-muted-foreground"> · {fmt.duration(s.minutes)}</span> : null}
            {staff ? (
              <span className="text-muted-foreground">
                {" "}
                · {l.with} {staff.name.split(" ")[0]}
              </span>
            ) : null}
          </span>
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {tab === "booked" ? (
          <span className="flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-muted px-3 text-[13px] font-medium text-muted-foreground">
            <CalendarCheck aria-hidden className="size-4 shrink-0" />
            <span className="truncate">
              {l.booked}
              {booked ? (
                <>
                  {` · ${day(booked.start)}, `}
                  <bdi>{fmt.clock(booked.start)}</bdi>
                </>
              ) : null}
            </span>
          </span>
        ) : (
          <button
            type="button"
            onClick={onBook}
            className={cn(
              "h-9 min-w-0 flex-1 cursor-pointer truncate rounded-lg bg-foreground px-3 text-sm font-medium text-background hover:bg-foreground/85",
              press,
              focusRing,
            )}
          >
            {tab === "expired" ? l.rebook : l.bookNow}
          </button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={l.moreFor(name)}
            className={cn("grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg", outline, pressSmall, focusRing)}
          >
            <MoreHorizontal aria-hidden className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={cn(popup, "w-40")}>
            <DropdownMenuItem variant="destructive" onClick={onRemove}>
              {l.remove}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  );
}

/** "Add waitlist": a small form in a popover. The slot is optional; without one the entry waits for any time. */
function AddWaitlist({
  customers,
  services,
  labels: l,
  onAdd,
}: {
  customers: Customer[];
  services: Service[];
  labels: SchedulerLabels;
  onAdd: (w: { customer: string; service: string; start?: Date }) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState("");
  const [service, setService] = useState("");
  const [slot, setSlot] = useState("");
  const pickedCustomer = customers.find((c) => c.id === customer);
  const pickedService = services.find((s) => s.id === service);
  const field = "h-9 w-full rounded-lg bg-card px-3 text-sm shadow-xs ring-1 ring-border/70 border-0";

  const submit = () => {
    if (!customer || !service) return;
    // datetime-local is local wall time without a zone, which is what new Date() reads it as.
    onAdd({ customer, service, start: slot ? new Date(slot) : undefined });
    setOpen(false);
    setCustomer("");
    setService("");
    setSlot("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-haspopup="dialog"
        className={cn(
          "flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-(--ap-accent) px-3.5 text-sm font-medium whitespace-nowrap text-(--ap-accent-ink) hover:opacity-90",
          press,
          focusRing,
        )}
      >
        {l.addWaitlist}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className={cn("w-72 rounded-xl bg-card p-4 shadow-lg ring-border/70", popup)}>
        <form
          aria-labelledby={`${id}-t`}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex flex-col gap-3"
        >
          <h3 id={`${id}-t`} className="text-sm font-semibold tracking-[-0.01em]">
            {l.addWaitlist}
          </h3>
          <div className="flex flex-col gap-1.5">
            <span id={`${id}-c`} className="text-[12px] leading-4 font-medium text-muted-foreground">
              {l.customer}
            </span>
            <Select value={customer} onValueChange={(v) => v && setCustomer(String(v))}>
              <SelectTrigger aria-labelledby={`${id}-c`} className={field}>
                <SelectValue>
                  {pickedCustomer ? (
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar
                        name={pickedCustomer.name}
                        id={pickedCustomer.id}
                        initials={pickedCustomer.initials}
                        tone={pickedCustomer.tone}
                        size={20}
                      />
                      <span className="truncate">{pickedCustomer.name}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{l.chooseCustomer}</span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={popup}>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <Avatar name={c.name} id={c.id} initials={c.initials} tone={c.tone} size={20} />
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <span id={`${id}-s`} className="text-[12px] leading-4 font-medium text-muted-foreground">
              {l.service}
            </span>
            <Select value={service} onValueChange={(v) => v && setService(String(v))}>
              <SelectTrigger aria-labelledby={`${id}-s`} className={field}>
                <SelectValue>
                  {pickedService ? (
                    <span className="truncate">{pickedService.name}</span>
                  ) : (
                    <span className="text-muted-foreground">{l.chooseService}</span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={popup}>
                {services.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] leading-4 font-medium text-muted-foreground">
              {l.preferredSlot} <span className="font-normal">({l.optional})</span>
            </span>
            <input
              type="datetime-local"
              step={900}
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className={cn(field, "tabular-nums", focusRing)}
            />
          </label>
          <button
            type="submit"
            disabled={!customer || !service}
            className={cn(
              "mt-1 h-9 cursor-pointer rounded-lg bg-(--ap-accent) px-3 text-sm font-medium text-(--ap-accent-ink) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
              press,
              focusRing,
            )}
          >
            {l.addToWaitlist}
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
