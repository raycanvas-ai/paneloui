'use client'

import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { ArrowRight, Banknote, CalendarDays, Check, ChevronDown, Eye, FilePlus, FileText, Lightbulb, Mail, MoreHorizontal, Phone, PhoneCall, StickyNote, Video, X } from '@keyline-icons/react'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'

import { cn } from '@/components/panelo/lib/utils'

import { isStale, useApp } from './app'
import { type Call, type EntryKind, firstName, fromIso, longDay, ME, money, names, near, daysOf, paymentsOf, PRODUCERS, plural, priceOf, type Budget, shortDay, times, toIso, type Film, until, weekday } from './data'
import { chip, Face, field, type Icon, iconButton, link, menuItem, nth, outline, popup, primary, raise } from './parts'

/* -------------------------------------------------------------------------- */
/*  What a film has besides its schedule: the story so far, calls, budgets,     */
/*  payments, notes and things to do. The overview shows the first three   */
/*  together; each also has a tab.                                             */
/* -------------------------------------------------------------------------- */

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section aria-label={title}>
            <div className="flex min-h-7 items-center justify-between gap-3">
                <h3 className="text-[14px] leading-5 font-semibold tracking-[-0.01em]">{title}</h3>
                {action}
            </div>
            <div className="mt-2">{children}</div>
        </section>
    )
}
const card = cn('rounded-xl bg-card', raise)
const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-xl bg-(--well) px-4 py-4 text-[13px] leading-5 text-(--quiet)">{children}</p>

/* -------------------------------- Activity -------------------------------- */

const ENTRY_ICON: Record<EntryKind, Icon> = { pitch: Lightbulb, schedule: CalendarDays, budget: FileText, opened: Eye, stage: ArrowRight, mail: Mail, paid: Banknote, note: StickyNote, call: Phone }

export function Activity({ film: t }: { film: Film }) {
    const [all, setAll] = useState(false)
    const log = all ? t.log : t.log.slice(0, 2)
    const more = t.log.length - 2
    return (
        <Section
            title="So far"
            action={
                more > 0 ? (
                    <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={cn(link, '-me-2 text-muted-foreground hover:bg-foreground/[0.05]')}>
                        {all ? 'Show less' : `Show ${more} more`}
                        <ChevronDown aria-hidden className={cn('size-3.5! transition-[rotate] duration-200 motion-reduce:transition-none', all && 'rotate-180')} />
                    </button>
                ) : null
            }>
            <ol>
                {log.map((e, i) => {
                    const Glyph = ENTRY_ICON[e.kind]
                    return (
                        <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                            {i < log.length - 1 ? <span aria-hidden className="absolute start-[13px] top-8 bottom-1 w-px bg-border" /> : null}
                            <span aria-hidden className={cn('grid size-7 shrink-0 place-items-center rounded-full [&_svg]:size-[15px]', i ? 'bg-(--well) text-foreground/65' : 'bg-(--brand-soft) text-(--brand-ink)')}>
                                <Glyph className={cn(e.kind === 'stage' && 'rtl:-scale-x-100')} />
                            </span>
                            <div className="min-w-0 flex-1 pt-1 text-[13px] leading-5">
                                <p className="flex items-baseline justify-between gap-4">
                                    <bdi className="min-w-0 font-medium">{e.title}</bdi>
                                    <time className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{e.time === 'now' ? 'Just now' : `${near(e.day)}, ${e.time}`}</time>
                                </p>
                                <p className="max-w-[64ch] text-pretty text-muted-foreground">
                                    <bdi>{e.text}</bdi>
                                </p>
                            </div>
                        </li>
                    )
                })}
            </ol>
        </Section>
    )
}

/* ---------------------------------- Calls --------------------------------- */

export function Calls({ film: t, adding, onAdding }: { film: Film; adding: boolean; onAdding: (on: boolean) => void }) {
    return (
        <Section
            title="Calls"
            action={
                adding ? null : (
                    <button type="button" onClick={() => onAdding(true)} className={cn(link, '-me-2')}>
                        <PhoneCall aria-hidden />
                        Book a call
                    </button>
                )
            }>
            <div className="grid gap-2">
                {adding ? <CallForm film={t} onDone={() => onAdding(false)} /> : null}
                {t.calls.map((c) => (
                    <CallCard key={c.id} film={t} call={c} />
                ))}
                {!adding && !t.calls.length ? <Empty>No calls booked.</Empty> : null}
            </div>
        </Section>
    )
}

function CallCard({ film: t, call: c }: { film: Film; call: Call }) {
    const { finishCall, cancelCall } = useApp()
    const How = c.how === 'Video call' ? Video : Phone
    const soon = c.day === 0 || c.day === 1
    return (
        <article className={cn(card, 'relative flex gap-x-5 p-4 @max-[460px]/pane:flex-col @max-[460px]/pane:gap-y-3', c.done && 'text-muted-foreground')}>
            <div className="w-[148px] shrink-0">
                <p className={cn('text-[13px] leading-5 font-medium', !c.done && 'text-(--brand-ink)')}>{c.done ? 'Done' : soon ? near(c.day) : weekday(c.day)}</p>
                <p className="text-[16px] leading-6 font-semibold tracking-[-0.01em] tabular-nums">{longDay(c.day)}</p>
                <p className="mt-1 text-[13px] leading-5 tabular-nums">
                    <bdi>{until(c.time)}</bdi>
                </p>
            </div>
            <div className="min-w-0 flex-1 space-y-1.5 border-border/70 text-[13px] leading-5 @min-[460px]/pane:border-s @min-[460px]/pane:ps-5">
                <p className="pe-8 font-medium">{c.what}</p>
                <p className="flex items-center gap-2">
                    <How aria-hidden className="mx-0.5 size-4 shrink-0 text-foreground/55" />
                    <span className="min-w-0 truncate">
                        {c.how} with {names(t.people, true)}
                    </span>
                </p>
                <p className="flex items-center gap-2">
                    <Face person={PRODUCERS[c.who]} className="size-5" />
                    {PRODUCERS[c.who].name}
                </p>
            </div>
            <Menu>
                <MenuTrigger aria-label={`Actions for the call on ${shortDay(c.day)}`} className={cn(iconButton, 'absolute end-2.5 top-2.5')}>
                    <MoreHorizontal aria-hidden />
                </MenuTrigger>
                <MenuContent align="end" sideOffset={4} className={cn(popup, 'w-44')}>
                    <MenuItem disabled={c.done} onSelect={() => finishCall(t.id, c.id)} className={menuItem} style={nth(0)}>
                        <Check aria-hidden />
                        Mark as done
                    </MenuItem>
                    <MenuItem disabled={c.done} onSelect={() => cancelCall(t.id, c.id)} className={menuItem} style={nth(1)}>
                        <X aria-hidden />
                        Cancel call
                    </MenuItem>
                </MenuContent>
            </Menu>
        </article>
    )
}

const HOW = ['Video call', 'Phone call'] as const

function CallForm({ film: t, onDone }: { film: Film; onDone: () => void }) {
    const { addCall } = useApp()
    const [how, setHow] = useState<Call['how']>('Video call')
    const [what, setWhat] = useState('Go through the schedule')
    const [date, setDate] = useState(toIso(1))
    const [time, setTime] = useState('11:00')
    const id = useId()
    const wrong = !date || fromIso(date) < 0 || !time || !what.trim()
    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (wrong) return
        addCall(t.id, { how, what: what.trim(), day: fromIso(date), time, who: ME })
        onDone()
    }
    return (
        <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && (e.preventDefault(), e.stopPropagation(), onDone())} className={cn(card, 'grid gap-3 p-4')}>
            <input autoFocus aria-label="What it’s about" value={what} onChange={(e) => setWhat(e.target.value)} maxLength={80} autoComplete="off" className={field} />
            <div className="flex flex-wrap items-center gap-2">
                <fieldset className="flex rounded-[10px] bg-(--well) p-0.5">
                    <legend className="sr-only">Kind of call</legend>
                    {HOW.map((h) => (
                        <label key={h} className="relative">
                            <input type="radio" name={id} checked={how === h} onChange={() => setHow(h)} className="peer sr-only" />
                            <span className="flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-[13px] text-(--quiet) transition-[background-color,color,box-shadow] duration-150 peer-checked:bg-card peer-checked:font-medium peer-checked:text-foreground peer-checked:shadow-xs peer-checked:ring-1 peer-checked:ring-border/70 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">{h}</span>
                        </label>
                    ))}
                </fieldset>
                <input type="date" aria-label="Day" min={toIso(0)} value={date} aria-invalid={!date || fromIso(date) < 0} onChange={(e) => setDate(e.target.value)} className={cn(field, 'w-[146px] tabular-nums')} />
                <input type="time" aria-label="Time" step={900} value={time} onChange={(e) => setTime(e.target.value)} className={cn(field, 'w-[112px] tabular-nums')} />
                <span className="ms-auto flex gap-2">
                    <button type="button" onClick={onDone} className={outline}>
                        Cancel
                    </button>
                    <button type="submit" disabled={wrong} className={primary}>
                        Book it
                    </button>
                </span>
            </div>
        </form>
    )
}

/* -------------------------------- Budgets ------------------------------- */

const STATE: Record<Budget['state'], { label: string; look: string }> = {
    sent: { label: 'Waiting', look: 'bg-foreground/[0.06] text-foreground/75' },
    accepted: { label: 'Approved', look: 'bg-(--brand-soft) text-(--brand-ink)' },
    replaced: { label: 'Replaced', look: 'bg-foreground/[0.06] text-(--quiet)' },
}

export function Budgets({ film: t, detailed }: { film: Film; detailed?: boolean }) {
    const { sendBudget, moveTo } = useApp()
    return (
        <Section
            title="Budgets"
            action={
                <button type="button" onClick={() => (t.budgets.length ? sendBudget(t.id) : moveTo(t.id, 'budget'))} className={cn(link, '-me-2')}>
                    <FilePlus aria-hidden />
                    {t.budgets.length ? 'Send a new one' : 'Send a budget'}
                </button>
            }>
            <div className="grid gap-2">
                {isStale(t) ? <p className="rounded-xl bg-(--well) px-4 py-3 text-[13px] leading-5">The schedule changed after this went out. It’s {money(priceOf(t.stops))} now.</p> : null}
                {t.budgets.map((p) => (
                    <article key={p.id} className={cn(card, 'relative flex gap-x-5 p-4 @max-[460px]/pane:flex-col @max-[460px]/pane:gap-y-3', p.state === 'replaced' && 'text-muted-foreground')}>
                        <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-2 pe-8 text-[13px] leading-5">
                                <FileText aria-hidden className="size-4 shrink-0 text-foreground/55" />
                                <span className="shrink-0 text-muted-foreground tabular-nums">{p.id}</span>
                                <span className="truncate font-medium">
                                    {t.title}, {plural(p.days, 'day')}
                                </span>
                            </p>
                            <dl className="mt-2.5 grid max-w-[340px] grid-cols-2 gap-x-4 text-[13px] leading-5">
                                <dt className="text-[12.5px] text-muted-foreground">Sent</dt>
                                <dt className="text-[12.5px] text-muted-foreground">Opened</dt>
                                <dd className="tabular-nums">{near(p.sent)}</dd>
                                <dd className="tabular-nums">
                                    <bdi className="inline-block first-letter:uppercase">{p.opened ? times(p.opened) : 'Not yet'}</bdi>
                                </dd>
                            </dl>
                        </div>
                        <div className="w-[156px] shrink-0 border-border/70 @min-[460px]/pane:border-s @min-[460px]/pane:ps-5">
                            <p className="text-[12.5px] leading-5 text-muted-foreground">Total</p>
                            <p className="text-[16px] leading-6 font-semibold tracking-[-0.01em] tabular-nums">{money(p.total)}</p>
                            <span className={cn(chip, 'mt-1', STATE[p.state].look)}>{STATE[p.state].label}</span>
                        </div>
                        <Menu>
                            <MenuTrigger aria-label={`Actions for ${p.id}`} className={cn(iconButton, 'absolute end-2.5 top-2.5')}>
                                <MoreHorizontal aria-hidden />
                            </MenuTrigger>
                            <MenuContent align="end" sideOffset={4} className={cn(popup, 'w-48')}>
                                <MenuItem disabled={p.state !== 'sent' || isStale(t)} onSelect={() => moveTo(t.id, 'greenlit')} className={menuItem} style={nth(0)}>
                                    <Check aria-hidden />
                                    They approved it
                                </MenuItem>
                                <MenuItem disabled={p.state === 'replaced'} onSelect={() => sendBudget(t.id)} className={menuItem} style={nth(1)}>
                                    <FilePlus aria-hidden />
                                    Replace it
                                </MenuItem>
                            </MenuContent>
                        </Menu>
                    </article>
                ))}
                {t.budgets.length ? null : <Empty>Nothing sent yet. As it stands it would be {money(priceOf(t.stops))}.</Empty>}
            </div>
            {detailed ? (
                <dl className="mt-4 text-[13px] leading-5 tabular-nums [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:border-b [&>div]:border-border/70 [&>div]:py-2.5">
                    {t.stops.map((s, i) => (
                        <div key={i}>
                            <dt>
                                {s.place}{' '}
                                <span className="text-muted-foreground">
                                    {plural(s.days, 'day')} at {money(s.rate)}
                                </span>
                            </dt>
                            <dd>{money(s.days * s.rate)}</dd>
                        </div>
                    ))}
                    <div className="border-0! text-[14px] font-semibold">
                        <dt>{plural(daysOf(t.stops), 'day')}</dt>
                        <dd>{money(priceOf(t.stops))}</dd>
                    </div>
                </dl>
            ) : null}
        </Section>
    )
}

/* -------------------------------- Payments -------------------------------- */

export function Payments({ film: t }: { film: Film }) {
    const { recordPayment } = useApp()
    const parts = paymentsOf(t)
    const paid = parts.reduce((n, p) => n + (p.paid ? p.amount : 0), 0)
    return (
        <Section title="Payments" action={<p className="text-[13px] text-muted-foreground tabular-nums">{paid ? `${money(paid)} of ${money(priceOf(t.stops))} is in` : 'Nothing in yet'}</p>}>
            <div aria-hidden className="flex gap-1">
                {parts.map((p) => (
                    <span key={p.label} className={cn('h-2 rounded-full transition-colors duration-300', p.paid ? 'bg-(--brand)' : p.late ? 'bg-(--late)/30' : 'bg-foreground/[0.08]')} style={{ flex: `${p.share} 1 0%` }} />
                ))}
            </div>
            <ul className="mt-2">
                {parts.map((p, i) => (
                    <li key={p.label} className="flex min-h-14 items-center gap-3 border-b border-border/70 text-[13px] leading-5 last:border-0">
                        <span className="min-w-0 flex-1">
                            <span className="block font-medium">{p.label}</span>
                            <span className={cn('tabular-nums', p.late ? 'text-(--late)' : 'text-muted-foreground')}>{p.due === null ? 'On signing' : p.late ? `${plural(-p.due, 'day')} late` : `Due ${shortDay(p.due)}`}</span>
                        </span>
                        <span className="font-medium tabular-nums">{money(p.amount)}</span>
                        <span className="flex w-[100px] justify-end">
                            {p.paid ? (
                                <span className={cn(chip, 'bg-(--brand-soft) text-(--brand-ink)')}>Paid</span>
                            ) : (
                                <button type="button" disabled={i !== t.paid} onClick={() => recordPayment(t.id)} className={cn(outline, 'h-8 rounded-lg px-2.5')}>
                                    Mark paid
                                </button>
                            )}
                        </span>
                    </li>
                ))}
            </ul>
        </Section>
    )
}

/* ----------------------------- Notes and tasks ---------------------------- */

/** One line that adds something and stays ready for the next. */
function AddLine({ label, onAdd }: { label: string; onAdd: (text: string) => void }) {
    const [text, setText] = useState('')
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                if (!text.trim()) return
                onAdd(text.trim())
                setText('')
            }}
            className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label={label} placeholder={label} autoComplete="off" maxLength={240} className={field} />
            <button type="submit" disabled={!text.trim()} className={primary}>
                Add
            </button>
        </form>
    )
}

export function Notes({ film: t }: { film: Film }) {
    const { addNote } = useApp()
    return (
        <Section title="Notes">
            <AddLine label="Write a note for the team" onAdd={(text) => addNote(t.id, text)} />
            <ul className="mt-2">
                {t.notes.map((n) => (
                    <li key={n.id} className="flex gap-3 border-b border-border/70 py-3.5 last:border-0">
                        <Face person={PRODUCERS[n.who]} className="size-7" />
                        <div className="min-w-0 text-[13px] leading-5">
                            <p>
                                <span className="font-medium">{firstName(PRODUCERS[n.who].name)}</span> <span className="text-muted-foreground">{near(n.day)}</span>
                            </p>
                            <p className="mt-0.5 max-w-[60ch] text-pretty break-words">
                                <bdi>{n.text}</bdi>
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </Section>
    )
}

export function Tasks({ film: t }: { film: Film }) {
    const { addTask, toggleTask } = useApp()
    return (
        <Section title="To do">
            <AddLine label="What needs doing?" onAdd={(text) => addTask(t.id, { text, due: 7 })} />
            <ul className="mt-2">
                {t.tasks.map((x) => (
                    <li key={x.id} className="border-b border-border/70 last:border-0">
                        <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-[13px] leading-5">
                            <input type="checkbox" checked={!!x.done} onChange={() => toggleTask(t.id, x.id)} className="peer sr-only" />
                            <span aria-hidden className="grid size-[18px] shrink-0 place-items-center rounded-full ring-[1.5px] ring-foreground/40 transition-[background-color,box-shadow] duration-150 ring-inset peer-checked:bg-(--brand) peer-checked:ring-(--brand) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                                {x.done ? <Check className="size-3 text-(--on-brand)" /> : null}
                            </span>
                            <span className="min-w-0 flex-1 peer-checked:text-muted-foreground peer-checked:line-through">{x.text}</span>
                            <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{x.done ? 'Done' : near(x.due)}</span>
                        </label>
                    </li>
                ))}
            </ul>
        </Section>
    )
}
