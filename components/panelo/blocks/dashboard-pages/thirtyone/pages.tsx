'use client'

import type { ReactNode } from 'react'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { dateOf, dates, countdown, money, monthOf, names, daysOf, paymentsOf, plural, priceOf, shortDay, stageOf, STAGES, type Film, upNext } from './data'
import { chip, Face, Faces, insetFocus, Days, outline, Photo } from './parts'

/* -------------------------------------------------------------------------- */
/*  The same films as a list and on a calendar, and the two pages beside them. */
/*  Lists share one row: a picture, two lines, and what matters at the end.    */
/* -------------------------------------------------------------------------- */

type RowProps = { id: string; lead: ReactNode; title: string; sub: ReactNode; middle?: ReactNode; end: ReactNode; action?: ReactNode }

function Row({ id, lead, title, sub, middle, end, action }: RowProps) {
    const { openFilm } = useApp()
    return (
        <li className="relative flex min-h-[60px] items-center gap-3 border-b border-border/60 px-4 py-2 text-[13px] leading-[18px] transition-colors duration-100 last:border-0 hover:bg-foreground/[0.02] sm:px-5">
            {lead}
            <span className="min-w-0 flex-1">
                <button type="button" aria-haspopup="dialog" onClick={() => openFilm(id)} className={cn('block max-w-full cursor-pointer truncate text-start text-[13.5px] leading-5 font-medium outline-none after:absolute after:inset-0', 'focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset')}>
                    {title}
                </button>
                <span className="block truncate text-muted-foreground tabular-nums">{sub}</span>
            </span>
            {middle ? <span className="min-w-0 flex-[0.8] @max-[720px]/list:hidden">{middle}</span> : null}
            <span className="shrink-0 text-end tabular-nums @min-[720px]/list:w-44">{end}</span>
            {action ? <span className="relative z-10 @max-[480px]/list:hidden">{action}</span> : null}
        </li>
    )
}

function Page({ groups, empty }: { groups: { label: string; note?: string; rows: RowProps[] }[]; empty: string }) {
    const full = groups.filter((g) => g.rows.length)
    return (
        <div className="@container/list min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            {full.map((g) => (
                <section key={g.label} aria-label={g.label}>
                    <h2 className="sticky top-0 z-20 flex h-9 items-center gap-2 border-b border-border/60 bg-[color-mix(in_oklab,var(--foreground)_2.5%,var(--card))] px-4 text-[13px] font-medium sm:px-5">
                        {g.label}
                        <span className="font-normal text-(--quiet) tabular-nums">{g.note ?? g.rows.length}</span>
                    </h2>
                    <ul>
                        {g.rows.map((r, i) => (
                            <Row key={r.id + i} {...r} />
                        ))}
                    </ul>
                </section>
            ))}
            {full.length ? null : <p className="px-5 py-20 text-center text-[13.5px] text-muted-foreground">{empty}</p>}
        </div>
    )
}

const Two = ({ top, sub, late }: { top: ReactNode; sub: ReactNode; late?: boolean }) => (
    <>
        <span className="block font-medium">{top}</span>
        <span className={cn('block', late ? 'text-(--late)' : 'text-muted-foreground')}>{sub}</span>
    </>
)
const Thumb = ({ film }: { film: Film }) => <Photo film={film} className="h-10 w-[54px] shrink-0 rounded-lg" />

export function ListPage() {
    const { shown } = useApp()
    return (
        <Page
            empty="No films match."
            groups={STAGES.map((s) => ({
                label: s.label,
                rows: shown
                    .filter((t) => t.stage === s.id)
                    .map((t) => {
                        const next = upNext(t)
                        return {
                            id: t.id,
                            lead: <Thumb film={t} />,
                            title: t.title,
                            sub: `${t.where}, ${dates(t)}`,
                            middle: (
                                <span className="flex items-center gap-6">
                                    <span className="flex w-40 min-w-0 items-center gap-2 text-foreground/80">
                                        <Faces people={t.people} className="size-[22px]" />
                                        <span className="truncate">{names(t.people, t.people.length > 1)}</span>
                                    </span>
                                    <Days stops={t.stops} day={t.stage === 'production' ? -t.start : undefined} className="@max-[980px]/list:hidden" />
                                </span>
                            ),
                            end: <Two top={money(priceOf(t.stops))} sub={next?.text ?? 'Nothing planned'} late={next?.late} />,
                        }
                    }),
            }))}
        />
    )
}

/** The year across. A film is as wide as its days, and its name stands beside it. */
export function CalendarPage() {
    const { shown, openFilm } = useApp()
    const list = shown.toSorted((a, b) => a.start - b.start)
    const from = Math.min(-15, ...list.map((t) => t.start - 7))
    const to = Math.max(300, ...list.map((t) => t.start + daysOf(t.stops) + 20))
    const share = (days: number) => (days / (to - from)) * 100
    const at = (day: number) => `${share(day - from)}%`
    const months = Array.from({ length: to - from }, (_, i) => from + i).filter((d) => dateOf(d) === 1)
    return (
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:thin]">
            <div className="relative min-h-full min-w-[980px] pb-6">
                <div aria-hidden className="sticky top-0 z-20 h-9 border-b border-border/70 bg-card text-[12px] text-muted-foreground">
                    {months.map((m) => (
                        <span key={m} className="absolute inset-y-0 flex items-center border-s border-border/70 ps-2" style={{ insetInlineStart: at(m) }}>
                            {monthOf(m, months.length > 11 ? 'short' : 'long')}
                        </span>
                    ))}
                </div>
                <div aria-hidden className="pointer-events-none absolute inset-0 top-9">
                    {months.map((m) => (
                        <span key={m} className="absolute inset-y-0 border-s border-border/50" style={{ insetInlineStart: at(m) }} />
                    ))}
                    <span className="absolute inset-y-0 border-s-[1.5px] border-(--brand)" style={{ insetInlineStart: at(0) }}>
                        <span className="absolute start-0 top-0 rounded-e-md bg-(--brand) px-1.5 text-[11px] leading-[18px] font-medium text-(--on-brand)">Today</span>
                    </span>
                </div>
                <ul className="@container pt-7">
                    {list.map((t) => {
                        const days = daysOf(t.stops)
                        // Near the end of the year there's no room left beside it, so the name stands before.
                        const flip = share(t.start - from) > 65
                        return (
                            <li key={t.id} className="relative h-[52px]">
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    aria-label={`${t.title}, ${dates(t)}, ${stageOf(t.stage).label}`}
                                    onClick={() => openFilm(t.id)}
                                    className={cn('absolute inset-y-1 flex cursor-pointer items-center gap-2.5 rounded-xl p-1 whitespace-nowrap transition-colors duration-150 hover:bg-foreground/[0.04]', flip && 'flex-row-reverse', insetFocus)}
                                    style={flip ? { insetInlineEnd: `calc(100% - ${at(t.start + days)} - 4px)` } : { insetInlineStart: `calc(${at(t.start)} - 4px)` }}>
                                    <span className="h-9 shrink-0" style={{ width: `max(36px, ${share(days)}cqw)` }}>
                                        <Photo film={t} className="size-full rounded-lg" />
                                    </span>
                                    <span className={cn('text-[13px] leading-[17px]', flip ? 'text-end' : 'text-start')}>
                                        <span className="block font-medium">{t.title}</span>
                                        <span className="block text-[12px] text-muted-foreground tabular-nums">
                                            {dates(t)}, {stageOf(t.stage).label}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
                {list.length ? null : <p className="px-5 py-14 text-center text-[13.5px] text-muted-foreground">No films match.</p>}
            </div>
        </div>
    )
}

export function PeoplePage() {
    const { shown } = useApp()
    const all = shown.flatMap((t) => t.people.map((p) => ({ t, p }))).sort((a, b) => a.p.name.localeCompare(b.p.name))
    const row = ({ t, p }: (typeof all)[number]): RowProps => ({
        id: t.id,
        lead: <Face person={p} className="size-9 text-[11px]" />,
        title: p.name,
        sub: `Directs ${t.title}`,
        middle: <span className="block truncate text-foreground/80">{p === t.people[0] ? t.email : `With ${t.people[0].name}`}</span>,
        end: <Two top={stageOf(t.stage).label} sub={t.stage === 'pitch' ? shortDay(t.start) : countdown(t)} />,
    })
    const group = (label: string, test: (t: Film) => boolean) => ({ label, rows: all.filter((x) => test(x.t)).map(row) })
    return <Page empty="Nobody matches." groups={[group('In production', (t) => t.stage === 'production'), group('Greenlit', (t) => t.stage === 'greenlit'), group('In talks', (t) => !['production', 'greenlit'].includes(t.stage))]} />
}

export function PaymentsPage() {
    const { shown, recordPayment } = useApp()
    const all = shown.filter((t) => t.stage === 'greenlit' || t.stage === 'production').flatMap((t) => paymentsOf(t).map((p, i) => ({ t, p, i })))
    const row = ({ t, p, i }: (typeof all)[number]): RowProps => ({
        id: t.id,
        lead: <Thumb film={t} />,
        title: t.title,
        sub: p.paid || p.due === null ? p.label : p.late ? <span className="text-(--late)">{`${p.label}, ${plural(-p.due, 'day')} late`}</span> : `${p.label}, due ${shortDay(p.due)}`,
        middle: (
            <span className="flex items-center gap-2 text-foreground/80">
                <Faces people={t.people} className="size-[22px]" />
                <span className="truncate">{names(t.people)}</span>
            </span>
        ),
        end: <span className="font-medium">{money(p.amount)}</span>,
        action: (
            <span className="flex w-[82px] justify-end">
                {p.paid ? (
                    <span className={cn(chip, 'bg-(--brand-soft) text-(--brand-ink)')}>Paid</span>
                ) : (
                    <button type="button" disabled={i !== t.paid} onClick={() => recordPayment(t.id)} className={cn(outline, 'h-8 rounded-lg px-2.5')}>
                        Mark paid
                    </button>
                )}
            </span>
        ),
    })
    const group = (label: string, list: typeof all) => ({ label, note: `${list.length}, ${money(list.reduce((n, x) => n + x.p.amount, 0))}`, rows: list.sort((a, b) => (a.p.due ?? -999) - (b.p.due ?? -999)).map(row) })
    return <Page empty="No payments match." groups={[group('Late', all.filter((x) => x.p.late)), group('Coming up', all.filter((x) => !x.p.paid && !x.p.late)), group('Paid', all.filter((x) => x.p.paid))]} />
}
