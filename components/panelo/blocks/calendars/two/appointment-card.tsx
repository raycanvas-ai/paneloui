"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleUser,
  Clock,
  Dumbbell,
  NotebookPen,
  X,
} from "@keyline-icons/react";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";

import { Checkbox } from "@/components/panelo/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/panelo/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/panelo/ui/select";
import { cn } from "@/components/panelo/lib/utils";

import type { Appointment, Customer, Icon, Service, Staff, StatusDef, Tone } from "./data";
import {
  at,
  focusRing,
  fold,
  hue,
  initialsOf,
  inkOn,
  solid,
  minutesOf,
  popup,
  press,
  pressSmall,
  sameDay,
  statusKind,
  tint,
  tone,
  toneFor,
  type Format,
  type SchedulerLabels,
} from "./lib";

/* -------------------------------------------------------------------------- */
/*  The appointment popover's content: one editable card. The status bar on    */
/*  top folds open the status chips (a status applies at once to a saved       */
/*  booking); every other field waits for Save.                               */
/* -------------------------------------------------------------------------- */

export type CardCtx = {
  statuses: StatusDef[];
  staff: Staff[];
  customers: Customer[];
  services: Service[];
  /** Saved bookings; drafts are not in here. */
  appointments: Appointment[];
  staffById: Map<string, Staff>;
  customerById: Map<string, Customer>;
  serviceById: Map<string, Service>;
  statusById: Map<string, StatusDef>;
  labels: SchedulerLabels;
  fmt: Format;
  slotMinutes: number;
  /** The status grid's fold, remembered across popovers. */
  statusOpen: boolean;
  setStatusOpen: (open: boolean) => void;
  /** Closes the popover (and discards a draft). */
  close: () => void;
  /** Commits a new or edited booking; the popover stays open for edits and closes for new ones. */
  save: (appt: Appointment, repeatWeeks: number) => void;
  /** Immediate, saved bookings only. */
  setStatus: (id: string, status: string) => void;
};

export function Avatar({
  name,
  initials,
  tone: t,
  id,
  size = 28,
  className,
}: {
  name: string;
  initials?: string;
  tone?: Tone;
  id?: string;
  size?: number;
  className?: string;
}) {
  const k = toneFor(id ?? name, t);
  return (
    <span
      aria-hidden
      className={cn("grid! shrink-0 place-items-center rounded-full leading-none font-semibold", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        background: solid(k),
        color: inkOn(k),
      }}
    >
      {initialsOf(name, initials)}
    </span>
  );
}

// Inline selects read as text until hovered; the stock up-down glyph gives way to a visible chevron.
const inline = cn(
  "-ms-1.5 h-auto w-auto cursor-pointer gap-1.5 rounded-lg border-0 bg-transparent px-1.5 py-1 shadow-none transition-[background-color] duration-150 ease-out hover:bg-foreground/[0.05] aria-expanded:bg-foreground/[0.05] dark:bg-transparent dark:hover:bg-foreground/[0.06] [&>svg:last-child]:hidden",
  focusRing,
);
const chevron = <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />;

function Row({ icon: I, label, children, className }: { icon: Icon; label?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-2.5 border-b border-border/70 py-3.5 ps-5 pe-4", className)}>
      <I className="mt-[3px] size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1">
        {label ? <p className="mb-1 text-[12.5px] leading-4 text-muted-foreground">{label}</p> : null}
        {children}
      </div>
    </div>
  );
}

const dateValue = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const WALK_IN = "__walk-in";
const first = (name?: string) => name?.split(" ")[0] ?? "";

export function AppointmentCard({ appt: a, isDraft, ctx }: { appt: Appointment; isDraft: boolean; ctx: CardCtx }) {
  const { labels, fmt } = ctx;
  const ids = useId();
  // null = not chosen yet (a fresh draft); "" = a walk-in.
  const [customer, setCustomer] = useState<string | null>(isDraft && !a.customer ? null : a.customer);
  const [service, setService] = useState(a.service);
  const [who, setWho] = useState(a.staff);
  const [day, setDay] = useState(dateValue(a.start));
  const [from, setFrom] = useState(minutesOf(a.start));
  const [to, setTo] = useState(sameDay(a.start, a.end) ? minutesOf(a.end) : 1440);
  const [repeat, setRepeat] = useState(false);
  const [notes, setNotes] = useState(a.notes ?? "");
  const [draftStatus, setDraftStatus] = useState(a.status);
  const [saved, setSaved] = useState(false);
  const dateInput = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The fold only animates once mounted, so a popover that opens with the chips shown doesn't grow them in.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const statusId = isDraft ? draftStatus : a.status;
  const status = ctx.statusById.get(statusId) ?? ctx.statuses[0];
  const c = customer ? ctx.customerById.get(customer) : undefined;
  const s = ctx.serviceById.get(service);
  const person = ctx.staffById.get(who);

  const [y, mo, d] = day.split("-").map(Number);
  const base = new Date(y, mo - 1, d);
  const start = at(base, from);
  const end = at(base, to);
  // Warn when the staff member already has someone then; double-booking stays their call.
  const clash = ctx.appointments.find(
    (x) =>
      x.id !== a.id &&
      x.staff === who &&
      statusKind(ctx.statusById.get(x.status)) !== "cancelled" &&
      +x.start < +end &&
      +x.end > +start,
  );
  const valid = customer !== null && Boolean(service && who) && to > from;
  const trimmed = notes.trim();
  const dirty =
    isDraft ||
    repeat ||
    customer !== a.customer ||
    service !== a.service ||
    who !== a.staff ||
    +start !== +a.start ||
    +end !== +a.end ||
    trimmed !== (a.notes ?? "");
  const ready = dirty && valid;

  const step = Math.max(5, ctx.slotMinutes);
  const grid = Array.from({ length: Math.floor(1440 / step) }, (_, i) => i * step);
  const starts = grid.includes(from) ? grid : [...grid, from].sort((p, q) => p - q);
  const ends = [...new Set([...grid.filter((m) => m > from), to > from ? to : 1440, 1440])].sort((p, q) => p - q);
  const time = (m: number) => fmt.clock(at(base, m));

  const pickService = (id: string) => {
    setService(id);
    const next = ctx.serviceById.get(id);
    // The service sets the length; the end can still be moved by hand afterwards.
    if (next) setTo(Math.min(1440, from + next.minutes));
  };
  const pickStatus = (id: string) => (isDraft ? setDraftStatus(id) : ctx.setStatus(a.id, id));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready || saved) return;
        ctx.save(
          {
            ...a,
            customer: customer ?? "",
            service,
            staff: who,
            start,
            end,
            notes: trimmed || undefined,
            status: statusId,
          },
          repeat ? 4 : 1,
        );
        setRepeat(false);
        setSaved(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setSaved(false), 1600);
      }}
      className="flex w-full flex-col bg-card text-foreground"
    >
      <Collapsible open={ctx.statusOpen} onOpenChange={ctx.setStatusOpen}>
        <CollapsibleTrigger
          className={cn(
            "group/bar relative flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 px-10 text-[12.5px] leading-4 font-semibold",
            hue,
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          )}
          style={{ background: solid(status.tone), color: inkOn(status.tone) }}
        >
          <span className="truncate">{labels.statusTitle(status.label)}</span>
          <ChevronUp
            aria-hidden
            className="size-3.5 shrink-0 transition-[rotate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-closed/bar:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className={mounted ? fold : "overflow-hidden"}>
          <RadioGroup
            aria-label={labels.status}
            value={statusId}
            onValueChange={(v) => v && pickStatus(String(v))}
            className="grid grid-cols-3 gap-2 border-b border-border/70 px-5 py-3.5"
          >
            {ctx.statuses.map((x) => (
              <Radio
                key={x.id}
                value={x.id}
                style={
                  {
                    "--c": tone(x.tone),
                    "--t": tint(x.tone, 14),
                  } as CSSProperties
                }
                className={cn(
                  "group/chip flex h-7 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-start text-[13px] leading-4 font-medium whitespace-nowrap ring-1 ring-border/70 transition-[background-color,box-shadow,color,scale] duration-150 ease-out hover:bg-foreground/[0.04] active:scale-[0.97] data-checked:bg-(--t) data-checked:ring-2 data-checked:ring-(--c) motion-reduce:transition-[background-color,box-shadow,color]",
                  focusRing,
                )}
              >
                <span aria-hidden className="grid place-items-center *:col-start-1 *:row-start-1">
                  <span className="size-2.5 rounded-[3px] bg-(--c) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-checked/chip:scale-50 group-data-checked/chip:opacity-0 motion-reduce:transition-opacity" />
                  <CircleCheck className="size-3.5 scale-50 text-(--c) opacity-0 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-checked/chip:scale-100 group-data-checked/chip:opacity-100 motion-reduce:transition-opacity" />
                </span>
                <span className="truncate">{x.label}</span>
              </Radio>
            ))}
          </RadioGroup>
        </CollapsibleContent>
      </Collapsible>

      <Row icon={CircleUser} label={labels.customer}>
        <Select
          value={customer === null ? undefined : customer || WALK_IN}
          onValueChange={(v) => v != null && setCustomer(v === WALK_IN ? "" : String(v))}
        >
          <SelectTrigger
            aria-label={labels.customer}
            autoFocus={isDraft && customer === null}
            // The Scheduler's popover reads this as its initial focus for a new draft.
            data-initial={isDraft && customer === null ? "" : undefined}
            className={cn(inline, "gap-2 py-0.5 text-sm leading-5")}
          >
            {c ? (
              <Avatar name={c.name} initials={c.initials} tone={c.tone} id={c.id} size={24} />
            ) : (
              <span aria-hidden className="size-6 rounded-full border border-dashed border-foreground/30" />
            )}
            <span className={cn("truncate", customer === null && "text-muted-foreground")}>
              {c?.name ?? (customer === "" ? labels.walkIn : labels.chooseCustomer)}
            </span>
            {chevron}
          </SelectTrigger>
          <SelectContent className={cn(popup, "max-h-72")}>
            <SelectItem value={WALK_IN}>
              <span aria-hidden className="size-5 rounded-full border border-dashed border-foreground/30" />
              {labels.walkIn}
            </SelectItem>
            {ctx.customers.map((x) => (
              <SelectItem key={x.id} value={x.id}>
                <Avatar name={x.name} initials={x.initials} tone={x.tone} id={x.id} size={20} />
                {x.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {c?.phone || c?.email ? (
          <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[12.5px] leading-4 text-muted-foreground">
            {c.phone ? (
              <a
                href={`tel:${c.phone.replace(/\s/g, "")}`}
                className={cn("shrink-0 rounded-sm transition-colors duration-150 hover:text-foreground", focusRing)}
              >
                <bdi dir="ltr">{c.phone}</bdi>
              </a>
            ) : null}
            {c.phone && c.email ? <span aria-hidden>·</span> : null}
            {c.email ? <span className="truncate">{c.email}</span> : null}
          </p>
        ) : null}
      </Row>

      <Row icon={Clock}>
        <div className="flex items-center gap-1">
          <Select
            value={String(from)}
            onValueChange={(v) => {
              if (v == null) return;
              const next = Number(v);
              setTo(Math.min(1440, next + (to - from)));
              setFrom(next);
            }}
          >
            <SelectTrigger aria-label={labels.starts} className={cn(inline, "gap-1 text-sm tabular-nums")}>
              <bdi>{time(from)}</bdi>
              {chevron}
            </SelectTrigger>
            <SelectContent className={cn(popup, "max-h-64")}>
              {starts.map((m) => (
                <SelectItem key={m} value={String(m)} className="tabular-nums">
                  <bdi>{time(m)}</bdi>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ArrowRight className="mx-0.5 size-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100" aria-hidden />
          <Select value={String(to)} onValueChange={(v) => v != null && setTo(Number(v))}>
            <SelectTrigger aria-label={labels.ends} className={cn(inline, "ms-0 gap-1 text-sm tabular-nums")}>
              <bdi>{time(to)}</bdi>
              {chevron}
            </SelectTrigger>
            <SelectContent className={cn(popup, "max-h-64")}>
              {ends.map((m) => (
                <SelectItem key={m} value={String(m)} className="tabular-nums">
                  <bdi>{time(m)}</bdi>
                  <span className="ms-auto ps-3 text-muted-foreground">{fmt.duration(m - from)}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <label className="ms-auto flex shrink-0 cursor-pointer items-center gap-2 text-sm leading-5">
            <Checkbox checked={repeat} onCheckedChange={(v) => setRepeat(Boolean(v))} />
            {labels.repeat}
          </label>
        </div>
        {/* The day reads as a heading; the native picker does the choosing. */}
        <span className="relative mt-0.5 block w-fit">
          <button
            type="button"
            onClick={() => {
              const el = dateInput.current;
              if (!el) return;
              try {
                el.showPicker();
              } catch {
                el.focus();
              }
            }}
            className={cn(inline, "flex items-center gap-1 text-sm leading-5 font-medium [&>svg:last-child]:block")}
          >
            {fmt.date(base, { weekday: "long", day: "numeric" })}
            {chevron}
          </button>
          <input
            ref={dateInput}
            type="date"
            tabIndex={-1}
            aria-hidden
            value={day}
            onChange={(e) => e.target.value && setDay(e.target.value)}
            className="pointer-events-none absolute inset-0 opacity-0"
          />
        </span>
        {/* The live region exists before its text lands, so the warning is announced. */}
        <div role="status">
          {clash ? (
            <p
              className="mt-2 rounded-lg px-2.5 py-1.5 text-[12.5px] leading-4 text-foreground"
              style={{ background: tint("orange", 20) }}
            >
              {labels.clash(
                first(person?.name),
                clash.customer ? first(ctx.customerById.get(clash.customer)?.name) : labels.walkIn,
                fmt.range(clash.start, clash.end),
              )}
            </p>
          ) : null}
        </div>
      </Row>

      <Row icon={Dumbbell} label={labels.service}>
        <Select value={service || undefined} onValueChange={(v) => v && pickService(String(v))}>
          <SelectTrigger aria-label={labels.service} className={cn(inline, "gap-1 py-0.5 text-sm leading-5")}>
            <span className={cn("truncate", !s && "text-muted-foreground")}>{s?.name ?? labels.chooseService}</span>
            {chevron}
          </SelectTrigger>
          <SelectContent className={popup}>
            {ctx.services.map((x) => (
              <SelectItem key={x.id} value={x.id}>
                {x.name}
                <span className="ms-auto ps-4 text-muted-foreground tabular-nums">
                  {fmt.duration(x.minutes)}
                  {x.price != null ? ` · ${fmt.money(x.price)}` : ""}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="mt-1 flex items-center gap-1 text-[13px] leading-5 text-muted-foreground">
          <span id={`${ids}-with`}>{labels.with}</span>
          <Select value={who} onValueChange={(v) => v && setWho(String(v))}>
            <SelectTrigger
              aria-labelledby={`${ids}-with ${ids}-who`}
              className={cn(inline, "ms-0 gap-1.5 py-0.5 text-[13px] text-foreground")}
            >
              {person ? (
                <Avatar name={person.name} initials={person.initials} tone={person.tone} id={person.id} size={20} />
              ) : null}
              <span id={`${ids}-who`}>{first(person?.name)}</span>
              {chevron}
            </SelectTrigger>
            <SelectContent className={popup}>
              {ctx.staff.map((x) => (
                <SelectItem key={x.id} value={x.id}>
                  <Avatar name={x.name} initials={x.initials} tone={x.tone} id={x.id} size={20} />
                  {x.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Row>

      <Row icon={NotebookPen} className="border-b-0">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={labels.notes}
          aria-label={labels.notes}
          dir="auto"
          rows={3}
          className="-mt-px h-[66px] w-full resize-none bg-transparent text-sm leading-5 text-pretty outline-none placeholder:text-muted-foreground"
        />
      </Row>

      <div className="flex items-center justify-end gap-2 border-t border-border/70 px-4 py-3.5">
        <button
          type="submit"
          // aria-disabled, not disabled: a disabled button drops focus to the page the moment Save lands.
          aria-disabled={saved || !ready}
          className={cn(
            "grid h-9 cursor-pointer place-items-center rounded-lg bg-(--ap-accent) px-3.5 text-sm font-medium whitespace-nowrap text-(--ap-accent-ink) shadow-xs *:col-start-1 *:row-start-1 aria-disabled:cursor-default aria-disabled:active:scale-100",
            !saved && "aria-disabled:opacity-45",
            press,
            focusRing,
          )}
        >
          <span aria-hidden={saved} className={cn("transition-opacity duration-150 ease-out", saved && "opacity-0")}>
            {labels.save}
          </span>
          <span
            aria-hidden={!saved}
            className={cn("flex items-center gap-1.5 transition-opacity duration-150 ease-out", !saved && "opacity-0")}
          >
            <Check
              aria-hidden
              className={cn(
                "size-4 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity",
                saved ? "scale-100" : "scale-50 opacity-0",
              )}
            />
            {labels.saved}
          </span>
        </button>
        <button
          type="button"
          onClick={ctx.close}
          aria-label={isDraft ? labels.discard : labels.close}
          className={cn(
            "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-border/70 bg-card text-muted-foreground shadow-xs hover:bg-muted/60 hover:text-foreground",
            pressSmall,
            focusRing,
          )}
        >
          <X className="size-4" aria-hidden />
        </button>
        <p role="status" className="sr-only">
          {saved ? labels.savedToast : ""}
        </p>
      </div>
    </form>
  );
}
