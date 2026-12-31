'use client'

import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Archive, Check, ChevronDown, ChevronUp, Compass, Copy, Mail, MoreHorizontal, Phone, PhoneCall, Repeat, Send, UserPlus } from '@keyline-icons/react'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'

import { Sheet, SheetContent, SheetTitle } from '@/components/panelo/ui/sheet'
import { cn } from '@/components/panelo/lib/utils'

import { isStale, liveBudget, useApp } from './app'
import { dates, EVERY, everyLabel, firstName, countdown, longDay, money, names, near, nextMail, paymentsOf, PRODUCERS, plural, priceOf, type StageId, stageAt, stageOf, STAGES, type Stop, times, type Film } from './data'
import { chip, Disc, Face, Faces, glass, iconButton, insetFocus, link, menuItem, nth, Photo, Picker, producerOptions, popup, primary, squareButton } from './parts'
import { Schedule } from './schedule'
import { Activity, Calls, Notes, Payments, Budgets, Tasks } from './sections'

/* -------------------------------------------------------------------------- */
/*  One film, in a drawer over the board. It floats 8px off the window's edge   */
/*  and the arrows that hang off its side step through the column behind it.    */
/*  Swipe it away, press outside, or Escape. On a phone it comes up from below. */
/* -------------------------------------------------------------------------- */

type TabId = 'overview' | 'calls' | 'budgets' | 'payments' | 'notes' | 'tasks'
type Place = { at: number; of: number }
type Props = { film: Film; place: Place; onStep: (by: 1 | -1) => void; onClose: () => void }

export function FilmDrawer({ open, phone, film, place, onStep, onClose, toast }: { open: boolean; phone: boolean; film: Film | null; place: Place; onStep: (by: 1 | -1) => void; onClose: () => void; toast: ReactNode }) {
    return (
        <Sheet side={phone ? 'bottom' : 'end'} open={open} onOpenChange={(o: boolean) => o || onClose()}>
            <SheetContent
                overlayClassName="bg-black/45 supports-backdrop-filter:backdrop-blur-none dark:bg-black/65"
                // The board may have moved the film while it was open, so the focus goes to its card, wherever that is.
                finalFocus={() => document.querySelector<HTMLElement>(`[data-card="${film?.id}"] [data-open-card]`)}
                className={cn('bg-transparent shadow-none', phone ? 'h-[calc(100dvh-28px)] w-full' : 'h-dvh w-[min(1096px,calc(100vw-64px))] py-2 pe-2')}>
                <div className={cn('relative min-h-0 flex-1 bg-card shadow-2xl ring-1 ring-black/10 dark:ring-white/12', phone ? 'rounded-t-[20px]' : 'rounded-[20px]')}>
                    {phone ? null : <Stepper place={place} onStep={onStep} className="absolute end-full top-3 me-2.5 flex flex-col rounded-full bg-card p-0.5 shadow-lg ring-1 ring-black/5 dark:ring-white/15 [&>button]:rounded-full" />}
                    <div className="h-full overflow-hidden rounded-[inherit]">{film ? <FilmRecord film={film} place={place} onStep={onStep} onClose={onClose} phone={phone} /> : null}</div>
                    {toast}
                </div>
            </SheetContent>
        </Sheet>
    )
}

function FilmRecord({ film: t, place, onStep, onClose, phone }: Props & { phone: boolean }) {
    const [tab, setTab] = useState<TabId>('overview')
    const [adding, setAdding] = useState(false)
    /** The schedule while a hand is on it. The price on the start side follows. */
    const [draft, setDraft] = useState<Stop[] | null>(null)
    const body = useRef<HTMLDivElement>(null)

    // The next film starts at its top, with no half-filled form from the last one.
    useEffect(() => {
        setAdding(false)
        setDraft(null)
        for (const el of [body.current, ...(body.current?.querySelectorAll('[data-scroll]') ?? [])]) el?.scrollTo({ top: 0, behavior: 'instant' })
    }, [t.id])

    const bookCall = () => {
        setTab('calls')
        setAdding(true)
    }
    const tabs: { id: TabId; label: string; count?: number; panel: ReactNode }[] = [
        {
            id: 'overview',
            label: 'Overview',
            panel: (
                <>
                    <Schedule film={t} draft={draft} onDraft={setDraft} />
                    <Activity key={t.id} film={t} />
                    <Calls film={t} adding={adding} onAdding={setAdding} />
                    <Budgets film={t} />
                </>
            ),
        },
        { id: 'calls', label: 'Calls', count: t.calls.length, panel: <Calls film={t} adding={adding} onAdding={setAdding} /> },
        { id: 'budgets', label: 'Budgets', count: t.budgets.length, panel: <Budgets film={t} detailed /> },
        { id: 'payments', label: 'Payments', panel: <Payments film={t} /> },
        { id: 'notes', label: 'Notes', count: t.notes.length, panel: <Notes key={t.id} film={t} /> },
        { id: 'tasks', label: 'To do', count: t.tasks.filter((x) => !x.done).length, panel: <Tasks key={t.id} film={t} /> },
    ]

    return (
        <div className="@container/sheet flex h-full min-h-0 flex-col">
            <header className="flex h-12 shrink-0 items-center gap-1 border-b border-border/70 ps-5 pe-3">
                <p className="me-auto truncate text-[13px] text-muted-foreground tabular-nums">
                    {place.at < 0 ? (
                        'Not in this view'
                    ) : (
                        <bdi>
                            {place.at + 1} of {place.of} in <span className="font-medium text-foreground">{stageOf(t.stage).label}</span>
                        </bdi>
                    )}
                </p>
                {phone ? <Stepper place={place} onStep={onStep} className="flex" /> : null}
                <button type="button" onClick={onClose} className={link}>
                    Close
                </button>
            </header>

            <div ref={body} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-width:none] @min-[760px]/sheet:grid @min-[760px]/sheet:grid-cols-[296px_minmax(0,1fr)] @min-[760px]/sheet:overflow-hidden">
                <div data-scroll="" className="contents @min-[760px]/sheet:flex @min-[760px]/sheet:min-h-0 @min-[760px]/sheet:flex-col @min-[760px]/sheet:overflow-y-auto @min-[760px]/sheet:overscroll-contain @min-[760px]/sheet:border-e @min-[760px]/sheet:border-border/70 @min-[760px]/sheet:[scrollbar-width:none]">
                    <Identity film={t} draft={draft} onCall={bookCall} onBudgets={() => setTab('budgets')} />
                    <People film={t} />
                </div>

                <Tabs value={tab} onValueChange={(v: unknown) => v && setTab(v as TabId)} data-scroll="" className="@container/pane min-w-0 shrink-0 @min-[760px]/sheet:min-h-0 @min-[760px]/sheet:overflow-y-auto @min-[760px]/sheet:overscroll-contain @min-[760px]/sheet:[scrollbar-width:none]">
                    <div className="space-y-4 px-5 pt-4 pb-3 @min-[560px]/pane:px-6">
                        <StagePath film={t} />
                        <Updates film={t} />
                    </div>
                    <TabsList aria-label="Film" className="sticky top-0 z-20 flex gap-5 overflow-x-auto border-b border-border/70 bg-card px-5 [scrollbar-width:none] @min-[560px]/pane:px-6">
                        {tabs.map((x) => (
                            <TabsTab key={x.id} value={x.id} className={cn('flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md text-[13px] whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground data-selected:font-medium data-selected:text-foreground', insetFocus)}>
                                {x.label}
                                {x.count ? <span className="grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-foreground/[0.06] px-1 text-[11px] leading-none font-medium text-foreground/70 tabular-nums">{x.count}</span> : null}
                            </TabsTab>
                        ))}
                        <TabsIndicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) rounded-full bg-foreground transition-[left,width] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
                    </TabsList>
                    {tabs.map((x) => (
                        <TabsPanel key={x.id} value={x.id} className="space-y-6 px-5 pt-4 pb-8 outline-none @min-[560px]/pane:px-6">
                            {x.panel}
                        </TabsPanel>
                    ))}
                </Tabs>
            </div>
        </div>
    )
}

/** Up and down through the column. */
function Stepper({ place, onStep, className }: Pick<Props, 'place' | 'onStep'> & { className?: string }) {
    return (
        <div className={className}>
            <button type="button" aria-label="Previous film" aria-keyshortcuts="K" disabled={place.at <= 0} onClick={() => onStep(-1)} className={iconButton}>
                <ChevronUp aria-hidden />
            </button>
            <button type="button" aria-label="Next film" aria-keyshortcuts="J" disabled={place.at < 0 || place.at >= place.of - 1} onClick={() => onStep(1)} className={iconButton}>
                <ChevronDown aria-hidden />
            </button>
        </div>
    )
}

/* ----------------------------- The start side ----------------------------- */

const side = 'px-5 @min-[560px]/sheet:px-6 @min-[760px]/sheet:px-5'

function Identity({ film: t, draft, onCall, onBudgets }: { film: Film; draft: Stop[] | null; onCall: () => void; onBudgets: () => void }) {
    const { moveTo, sendBudget, sendMail, recordPayment, assign, letGo } = useApp()
    const stale = isStale(t)
    const budget = liveBudget(t)
    const stops = draft ?? t.stops
    const by = priceOf(stops) - priceOf(t.stops)
    const paid = paymentsOf(t).reduce((n, p) => n + (p.paid ? p.amount : 0), 0)
    const settled = t.stage === 'greenlit' && t.paid === 3
    /** Paid up, and the day has come. */
    const gone = settled && t.start <= 0
    const next = () => {
        if (t.stage === 'budget' && stale) return sendBudget(t.id)
        if (t.stage === 'production' || (settled && !gone)) return sendMail(t.id)
        if (t.stage === 'greenlit' && !gone) return recordPayment(t.id)
        moveTo(t.id, STAGES[stageAt(t.stage) + 1].id)
    }
    return (
        <div className={cn('shrink-0 pt-4', side)}>
            <div className="@min-[560px]/sheet:flex @min-[560px]/sheet:gap-5 @min-[760px]/sheet:block">
                {t.photo ? (
                    <div className="relative shrink-0 overflow-hidden rounded-xl @min-[560px]/sheet:w-[240px] @min-[760px]/sheet:w-auto">
                        <Photo key={t.id} film={t} className="h-[148px] w-full" />
                        <span className={cn(glass, 'absolute start-2 bottom-2')}>{countdown(t)}</span>
                    </div>
                ) : (
                    <blockquote className="shrink-0 rounded-xl bg-(--well) p-4 text-[14px] leading-[21px] text-pretty @min-[560px]/sheet:w-[240px] @min-[760px]/sheet:w-auto">
                        <bdi>“{t.logline}”</bdi>
                    </blockquote>
                )}
                <div className="min-w-0 flex-1">
                    <p className="mt-4 flex h-[22px] items-center gap-2 text-[12.5px] text-muted-foreground tabular-nums @min-[560px]/sheet:mt-0 @min-[760px]/sheet:mt-4">
                        Film {t.ref}
                        {t.tag ? <span className={cn(chip, 'bg-foreground/[0.06] text-foreground/75')}>{t.tag}</span> : null}
                    </p>
                    <SheetTitle className="mt-1 text-[20px] leading-[26px] font-semibold tracking-[-0.02em] text-balance outline-none">{t.title}</SheetTitle>
                    <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground tabular-nums">
                        <bdi>
                            {dates(t)}, crew of {t.crew}
                        </bdi>
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                        <button type="button" onClick={next} className={cn(primary, 'min-w-0 flex-1')}>
                            {gone ? 'Start shooting' : settled ? 'Send a message' : stale ? 'Send new budget' : stageOf(t.stage).next}
                        </button>
                        <button type="button" aria-label="Book a call" onClick={onCall} className={squareButton}>
                            <PhoneCall aria-hidden />
                        </button>
                        <Menu>
                            <MenuTrigger aria-label="More actions" className={squareButton}>
                                <MoreHorizontal aria-hidden />
                            </MenuTrigger>
                            <MenuContent align="end" sideOffset={6} className={cn(popup, 'w-52')}>
                                {producerOptions
                                    .filter((p) => p.id !== t.producer)
                                    .map((p, i) => (
                                        <MenuItem key={p.id} onSelect={() => assign(t.id, p.id)} className={menuItem} style={nth(i)}>
                                            <UserPlus aria-hidden />
                                            Hand to {p.label}
                                        </MenuItem>
                                    ))}
                                <MenuItem onSelect={() => letGo(t.id)} className={menuItem} style={nth(2)}>
                                    <Archive aria-hidden />
                                    Archive the film
                                </MenuItem>
                            </MenuContent>
                        </Menu>
                    </div>
                </div>
            </div>

            <div className="mt-4 rounded-xl bg-(--well) px-4 py-3">
                <p className="text-[12.5px] leading-5 text-(--quiet) tabular-nums">{draft ? 'With this schedule' : t.paid === 3 ? 'Paid in full' : paid ? `${money(paid)} paid of` : stale ? 'Changed since the budget' : budget ? (budget.opened ? `Budget, opened ${times(budget.opened)}` : 'Budget, not opened yet') : 'Estimate'}</p>
                <p className="flex items-center justify-between gap-2">
                    <span className="text-[22px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">{money(priceOf(stops))}</span>
                    {by ? (
                        <span className="text-[13px] font-medium text-(--brand-ink) tabular-nums">
                            {by < 0 ? '−' : '+'}
                            {money(Math.abs(by))}
                        </span>
                    ) : (
                        <button type="button" aria-label="View the budget" onClick={onBudgets} className={cn(link, '-me-2 hover:bg-foreground/[0.05]')}>
                            View
                        </button>
                    )}
                </p>
            </div>
        </div>
    )
}

function People({ film: t }: { film: Film }) {
    const { assign } = useApp()
    return (
        <div className={cn('order-last flex shrink-0 grow flex-col pt-5 pb-4 @min-[760px]/sheet:order-none', side)}>
            <h3 className="border-b border-border/70 pb-2 text-[13px] font-semibold">{t.people.length > 1 ? 'Directors' : 'Director'}</h3>
            <div className="mt-3 flex items-center gap-3">
                <Faces people={t.people} className={cn('text-[11px]', t.people.length > 1 ? 'size-7' : 'size-8')} />
                <p className="min-w-0 text-[13px] leading-[18px] font-medium text-balance">{names(t.people)}</p>
            </div>
            <dl className="mt-1.5">
                {t.email ? <Fact icon={Mail} name="Email" value={t.email} copy /> : null}
                {t.phone ? <Fact icon={Phone} name="Phone" value={t.phone} copy /> : null}
                <Fact icon={Compass} name="Came through" value={t.source} />
            </dl>
            <h3 className="mt-4 border-b border-border/70 pb-2 text-[13px] font-semibold">Producer</h3>
            <Picker
                label="Producer"
                value={t.producer}
                options={producerOptions}
                onPick={(p) => assign(t.id, p)}
                className={cn('-mx-1.5 mt-1.5 flex h-11 cursor-pointer items-center gap-3 rounded-lg px-1.5 text-[13px] font-medium transition-colors duration-150 hover:bg-foreground/[0.04] data-open:bg-foreground/[0.04] [&>svg]:ms-auto [&>svg]:size-4 [&>svg]:text-muted-foreground', insetFocus)}
                trigger={
                    <>
                        <Face person={PRODUCERS[t.producer]} className="size-8" />
                        {PRODUCERS[t.producer].name}
                        <ChevronDown aria-hidden />
                    </>
                }
            />
            <p className="mt-auto pt-5 text-[12.5px] leading-4 text-muted-foreground tabular-nums">
                {firstName(t.people[0].name)} pitched it {t.first ? longDay(-t.first) : 'today'}
            </p>
        </div>
    )
}

/** A fact with its icon. The ones you'd paste somewhere copy when pressed. */
function Fact({ icon, name, value, copy }: { icon: typeof Mail; name: string; value: string; copy?: boolean }) {
    const { say } = useApp()
    const [copied, setCopied] = useState(false)
    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 1600)
        return () => clearTimeout(id)
    }, [copied])
    const swap = 'col-start-1 row-start-1 size-4! transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
    return (
        <div className="group/fact relative flex min-h-11 items-center gap-3">
            <Disc icon={icon} />
            <div className="min-w-0 flex-1 text-[13px] leading-[17px]">
                <dt className="text-[12px] text-muted-foreground">{name}</dt>
                <dd className="truncate">
                    <bdi>{value}</bdi>
                </dd>
            </div>
            {copy ? (
                <button
                    type="button"
                    aria-label={`Copy ${name.toLowerCase()}`}
                    onClick={() =>
                        navigator.clipboard.writeText(value).then(
                            () => (setCopied(true), say(`Copied ${value}`)),
                            () => say(`Couldn’t copy. It’s ${value}`)
                        )
                    }
                    className={cn(iconButton, 'absolute end-0 bg-card opacity-0 transition-[opacity,background-color,color] group-hover/fact:opacity-100 hover:bg-[color-mix(in_oklab,var(--foreground)_6%,var(--card))] focus-visible:opacity-100 pointer-coarse:opacity-100')}>
                    <Copy aria-hidden className={cn(swap, copied && 'scale-25 opacity-0 blur-[4px]')} />
                    <Check aria-hidden className={cn(swap, 'text-(--brand-ink)', !copied && 'scale-25 opacity-0 blur-[4px]')} />
                </button>
            ) : null}
        </div>
    )
}

/* ---------------------------------- Stage --------------------------------- */

const NOTCH = {
    first: 'polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)',
    middle: 'polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%, 8px 50%)',
    last: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 8px 50%)',
}

/** The way there as arrows. Press one to move the film; they're radios, so arrow keys work too. */
function StagePath({ film: t }: { film: Film }) {
    const { moveTo } = useApp()
    const [over, setOver] = useState<StageId | null>(null)
    const name = useId()
    const at = stageAt(t.stage)
    const peek = over && over !== t.stage ? over : null
    return (
        <fieldset onPointerLeave={() => setOver(null)}>
            <legend className="sr-only">Stage</legend>
            <p aria-hidden className="flex items-baseline justify-between gap-3 text-[13px] leading-5">
                <span>
                    <span className="text-muted-foreground">{peek ? 'Move to' : 'Stage'}</span> <span className="ps-0.5 font-medium">{stageOf(peek ?? t.stage).label}</span>
                </span>
                <bdi className="text-muted-foreground tabular-nums">{t.since ? `Here for ${plural(t.since, 'day')}` : 'Here since today'}</bdi>
            </p>
            <div className="mt-2 flex overflow-hidden rounded-lg">
                {STAGES.map((s, i) => (
                    <label key={s.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(s.id)} className={cn('group/step relative grid h-[30px] min-w-0 flex-1 cursor-pointer place-items-center', i && '-ms-[6px]', i === at && '@max-[480px]/pane:flex-[2.4]')}>
                        <input type="radio" name={name} value={s.id} checked={i === at} onChange={() => moveTo(t.id, s.id)} className="peer sr-only" />
                        <span
                            aria-hidden
                            className={cn('absolute inset-0 transition-colors duration-200 rtl:-scale-x-100', i === at ? 'bg-(--brand)' : i < at ? 'bg-(--brand-mid) group-hover/step:bg-[oklch(from_var(--brand-mid)_calc(l-0.03)_c_h)]' : 'bg-foreground/[0.06] group-hover/step:bg-foreground/[0.1]')}
                            style={{ clipPath: NOTCH[i === 0 ? 'first' : i === STAGES.length - 1 ? 'last' : 'middle'] }}
                        />
                        <span className={cn('relative truncate px-2 text-[12.5px] leading-none font-medium', i === at ? 'text-(--on-brand)' : i < at ? 'text-(--brand-ink)' : 'text-foreground/65', i !== at && '@max-[480px]/pane:sr-only')}>{s.label}</span>
                        <span aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-1 rounded-md peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

/* --------------------------------- Updates -------------------------------- */

function Updates({ film: t }: { film: Film }) {
    const { setEvery, sendMail } = useApp()
    const mail = nextMail(t)
    return (
        <div className="grid grid-cols-1 gap-x-6 gap-y-2 @min-[480px]/pane:grid-cols-2">
            <div className="flex items-center gap-3">
                <Disc icon={Repeat} />
                <div className="min-w-0 text-[13px] leading-[17px]">
                    <p className="text-[12px] text-muted-foreground">Updates by email</p>
                    <p className="font-medium">{everyLabel(t.every)}</p>
                </div>
                <Picker label="Updates" value={String(t.every)} options={EVERY} onPick={(v) => setEvery(t.id, Number(v))} className={cn(link, 'ms-auto @max-[480px]/pane:-me-2')} trigger="Change" />
            </div>
            <div className="flex items-center gap-3">
                <Disc icon={Send} />
                <div className="min-w-0 text-[13px] leading-[17px]">
                    <p className="text-[12px] text-muted-foreground tabular-nums">{mail ? `Next, ${near(mail.day).replace(/^To/, 'to')} at 10:00` : 'Next'}</p>
                    <p className="truncate font-medium">
                        <bdi>{mail ? mail.text : 'Nothing planned'}</bdi>
                    </p>
                </div>
                <button type="button" disabled={!mail} onClick={() => sendMail(t.id)} className={cn(link, '-me-2 ms-auto')}>
                    Send now
                </button>
            </div>
        </div>
    )
}
