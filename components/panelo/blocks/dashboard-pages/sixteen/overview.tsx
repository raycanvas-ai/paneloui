'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Clock, MoreHorizontal } from '@keyline-icons/react'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/panelo/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/panelo/ui/tabs'
import { cn } from '@/components/panelo/lib/utils'

import { useWork } from './app'
import { activity, type Activity, CYCLES, type CycleId, DAY_HOURS, focusRing, GOAL, people, performance, type Project, PROJECTS, solid, type Tone } from './data'
import { Face, hatch, iconButton, KindPill, outline, panel, primary, sectionTitle } from './parts'

/* --------------------------------- Overview -------------------------------- */

/** The Overview tab: where the sprint's hours went, who is at goal, and what changed. */
export function Summary({ onViewAll }: { onViewAll: () => void }) {
    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-4 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
                <SprintHours />
                <Delivery />
            </div>

            <section aria-labelledby="wk-latest">
                <ActivityFeed title="Latest" titleId="wk-latest" list={activity.slice(0, 4)} onViewAll={onViewAll} />
            </section>
        </div>
    )
}

const cardHead = 'flex items-start justify-between gap-3'
const cardTitle = 'text-[14px] leading-5 font-semibold tracking-[-0.01em]'
const cardSub = 'mt-0.5 text-[12.5px] leading-4 text-muted-foreground'
const glide = 'duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none'

/** Ink for a figure printed on a bar: the accent deepened on an accent bar, plain text on a grey one. */
const barInk = (tone: Tone) => (tone === 'neutral' ? 'var(--foreground)' : `color-mix(in oklab, ${solid(tone)} 24%, black)`)
/** Under-goal bars sit a step quieter than the page's neutral, so the accent bars carry the chart. */
const barFill = (tone: Tone) => (tone === 'neutral' ? 'color-mix(in oklab, var(--foreground) 16%, var(--card))' : solid(tone))

/* ------------------------------- Sprint hours ------------------------------ */

/**
 * The sprint day by day: one column per working day, 24 team hours tall. Spent fills from the bottom in the accent,
 * booked sits on it in the soft step, and what's left is hatch. Today is marked; pointing at a day reads it out.
 */
function SprintHours() {
    const [cycleId, setCycleId] = useState<CycleId>('current')
    const [hot, setHot] = useState<number | null>(null)
    const cycle = CYCLES.find((c) => c.id === cycleId)!
    const total = cycle.days.length * DAY_HOURS
    const spent = cycle.days.reduce((a, d) => a + d.spent, 0)
    const booked = cycle.days.reduce((a, d) => a + d.booked, 0)
    const day = hot === null ? null : cycle.days[hot]

    return (
        <article aria-labelledby="wk-hours" className={cn(panel, 'flex flex-col p-5')}>
            <div className={cardHead}>
                <div>
                    <h2 id="wk-hours" className={cardTitle}>
                        Sprint hours
                    </h2>
                    <p className={cardSub}>
                        {cycle.name} · {cycle.left}
                    </p>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger className={cn(outline, 'h-7 px-2 text-[12px] aria-expanded:bg-foreground/[0.04] [&_svg]:size-3.5')}>
                        <Clock aria-hidden />
                        {cycle.label}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuRadioGroup value={cycleId} onValueChange={(v) => (setCycleId(v as CycleId), setHot(null))}>
                            {CYCLES.map((c) => (
                                <DropdownMenuRadioItem key={c.id} value={c.id} closeOnSelect>
                                    {c.label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-[34px] leading-10 font-semibold tracking-[-0.03em] tabular-nums">{spent}h</span>
                <span className="text-[13px] text-muted-foreground tabular-nums">spent of {total}h</span>
            </p>
            {/* One line that reads the sprint, or the day you point at; it keeps its height so nothing jumps. */}
            <p className="mt-1 h-4 truncate text-[12.5px] leading-4 text-muted-foreground tabular-nums" aria-live="polite">
                {day ? (
                    <>
                        <span className="font-medium text-foreground">{day.date}</span> · {day.spent ? `${day.spent}h spent` : ''}
                        {day.spent && day.booked ? ', ' : ''}
                        {day.booked ? `${day.booked}h booked` : ''} of {DAY_HOURS}h
                    </>
                ) : (
                    `${booked}h booked · ${total - spent - booked}h still open`
                )}
            </p>

            <div className="mt-4 flex min-h-[120px] flex-1 items-stretch gap-1.5" onPointerLeave={() => setHot(null)} role="img" aria-label={`${cycle.name}: ${cycle.days.map((d) => `${d.date} ${d.spent}h spent, ${d.booked}h booked`).join('; ')}`}>
                {cycle.days.map((d, i) => (
                    <div key={d.date} onPointerEnter={() => setHot(i)} className={cn('flex min-w-0 flex-1 flex-col gap-2 transition-opacity duration-200', hot !== null && hot !== i && 'opacity-40')}>
                        <div className={cn('relative flex flex-1 flex-col justify-end overflow-hidden rounded-md', d.today && 'ring-1 ring-(--wk-accent) ring-offset-2 ring-offset-card')} style={hatch}>
                            <span className={cn('transition-[height]', glide)} style={{ height: `${(d.booked / DAY_HOURS) * 100}%`, background: solid('soft') }} />
                            <span className={cn('transition-[height]', glide)} style={{ height: `${(d.spent / DAY_HOURS) * 100}%`, background: solid('accent') }} />
                        </div>
                        <span className={cn('text-center text-[11px] leading-none tabular-nums', d.today ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{d.today ? 'Today' : d.day}</span>
                    </div>
                ))}
            </div>

            <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px]" aria-label="Legend">
                <li className="flex items-center gap-1.5 text-foreground/85">
                    <span aria-hidden className="size-2 rounded-full" style={{ background: solid('accent') }} />
                    Spent
                </li>
                <li className="flex items-center gap-1.5 text-foreground/85">
                    <span aria-hidden className="size-2 rounded-full" style={{ background: solid('soft') }} />
                    Booked
                </li>
                <li className="flex items-center gap-1.5 text-foreground/85">
                    <span aria-hidden className="size-2 rounded-[3px] ring-1 ring-border" style={hatch} />
                    Open
                </li>
            </ul>
        </article>
    )
}

/* --------------------------------- Delivery -------------------------------- */

/**
 * Who shipped what they committed: one row per person, best first, a bar to their share and one dashed goal line
 * through every row. At or over goal is the accent; under it is grey. The change on last sprint closes each row.
 */
function Delivery() {
    const [project, setProject] = useState<Project>('iOS app')
    const [hot, setHot] = useState<string | null>(null)
    const rows = [...performance[project]].sort((a, b) => b.done - a.done)
    const atGoal = rows.filter((r) => r.done >= GOAL).length

    return (
        <article aria-labelledby="wk-delivery" className={cn(panel, 'flex flex-col p-5')}>
            <div className={cardHead}>
                <div className="min-w-0">
                    <h2 id="wk-delivery" className={cardTitle}>
                        Delivery
                    </h2>
                    <p className={cardSub}>
                        Shipped vs. committed · <span className="text-foreground/85 tabular-nums">{atGoal} of {rows.length}</span> at goal
                    </p>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger className={cn(primary, 'h-7 gap-1 px-2.5 text-[12px] [&_svg]:size-3.5')} aria-label={`Project: ${project}`}>
                        {project}
                        <ChevronDown aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuRadioGroup value={project} onValueChange={(v) => setProject(v as Project)}>
                            {PROJECTS.map((p) => (
                                <DropdownMenuRadioItem key={p} value={p} closeOnSelect>
                                    {p}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <ul className="relative mt-5 flex flex-1 flex-col justify-between gap-3" onPointerLeave={() => setHot(null)}>
                {/* One goal line through every row: past the names (5.25rem + gap) and GOAL% into the bar track, which ends before the change column (2.5rem + gap). */}
                <li aria-hidden className="pointer-events-none absolute -inset-y-1 z-10 border-s border-dashed border-foreground/40" style={{ insetInlineStart: `calc(6rem + (100% - 9.25rem) * ${GOAL / 100})` }} />
                {rows.map((r) => {
                    const person = people[r.person]
                    const tone: Tone = r.done >= GOAL ? 'accent' : 'neutral'
                    // A short bar can't hold its figure, so the figure sits just past its end instead.
                    const inside = r.done >= 26
                    return (
                        <li
                            key={r.person}
                            onPointerEnter={() => setHot(r.person)}
                            className={cn('flex items-center gap-3 transition-opacity duration-200', hot !== null && hot !== r.person && 'opacity-45')}>
                            <span className="sr-only">{`${person.name}: shipped ${r.done}% of committed issues, ${r.change >= 0 ? 'up' : 'down'} ${Math.abs(r.change)} points on last sprint`}</span>
                            <span aria-hidden className="flex w-[5.25rem] shrink-0 items-center gap-2">
                                <Face person={person} className="size-5 text-[20px]" />
                                <span className="truncate text-[13px] text-foreground/85">{person.short}</span>
                            </span>
                            <span aria-hidden className="relative h-7 min-w-0 flex-1">
                                <span className="absolute inset-0 overflow-hidden rounded-md" style={hatch}>
                                    <span className={cn('absolute inset-y-0 start-0 flex items-center justify-end rounded-md pe-2 transition-[width,background-color]', glide)} style={{ width: `${Math.max(r.done, 4)}%`, background: barFill(tone) }}>
                                        {inside ? (
                                            <span className="text-[12px] leading-none font-semibold tabular-nums" style={{ color: barInk(tone) }}>
                                                {r.done}%
                                            </span>
                                        ) : null}
                                    </span>
                                </span>
                                {inside ? null : (
                                    <span className={cn('absolute top-1/2 -translate-y-1/2 ps-1.5 text-[12px] leading-none font-semibold tabular-nums transition-[inset-inline-start]', glide)} style={{ insetInlineStart: `${Math.max(r.done, 4)}%` }}>
                                        {r.done}%
                                    </span>
                                )}
                            </span>
                            <span aria-hidden className={cn('flex w-10 shrink-0 items-center justify-end gap-0.5 text-[12px] font-medium tabular-nums', r.change <= 0 && 'text-muted-foreground')} style={r.change > 0 ? { color: 'color-mix(in oklab, var(--tone-green-solid) 66%, var(--foreground))' } : undefined}>
                                {r.change > 0 ? <ArrowUp className="size-3" strokeWidth={2.6} /> : r.change < 0 ? <ArrowDown className="size-3" strokeWidth={2.6} /> : null}
                                {r.change === 0 ? '±0' : Math.abs(r.change)}
                            </span>
                        </li>
                    )
                })}
            </ul>
            <div className="mt-4 flex items-center justify-between text-[12px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <span aria-hidden className="h-3 border-s border-dashed border-foreground/50" />
                    Goal {GOAL}%
                </span>
                <span>vs. last sprint</span>
            </div>
        </article>
    )
}

/* --------------------------------- Activity -------------------------------- */

type Filter = 'all' | 'mentions' | 'replies'
const FILTERS: { id: Filter; label: string; test: (a: Activity) => boolean; empty: string }[] = [
    { id: 'all', label: 'All', test: () => true, empty: 'Quiet so far. Changes to issues you follow land here.' },
    { id: 'mentions', label: 'Mentions', test: (a) => !!a.mention, empty: 'No mentions yet. When someone @mentions you, it lands here.' },
    { id: 'replies', label: 'Replies', test: (a) => a.kind === 'comment', empty: 'No replies yet. Replies on issues you follow land here.' },
]

const segment = 'h-8 gap-0.5 rounded-lg bg-foreground/[0.05] p-[3px] text-muted-foreground'
const segmentItem =
    'h-full flex-none cursor-pointer rounded-md border-0 px-2.5 text-[12.5px] font-medium text-muted-foreground shadow-none transition-[background-color,color,box-shadow] duration-200 hover:text-foreground data-selected:bg-card data-selected:text-foreground data-selected:shadow-xs data-selected:ring-1 data-selected:ring-border dark:text-muted-foreground dark:data-selected:border-transparent dark:data-selected:bg-foreground/[0.1] dark:data-selected:text-foreground'

/** Activity rows with an All / Mentions / Replies filter. Overview shows the latest four; the Activity tab shows the lot, by day. */
export function ActivityFeed({ title, titleId, list, onViewAll, grouped }: { title: string; titleId: string; list: Activity[]; onViewAll?: () => void; grouped?: boolean }) {
    const [filter, setFilter] = useState<Filter>('all')
    return (
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="gap-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={titleId} className={sectionTitle}>
                    {title}
                </h2>
                <div className="flex items-center gap-3">
                    <TabsList className={segment} aria-label="Show">
                        {FILTERS.map((f) => (
                            <TabsTrigger key={f.id} value={f.id} className={segmentItem}>
                                {f.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    {onViewAll ? (
                        <button type="button" onClick={onViewAll} className={cn('cursor-pointer rounded text-[13px] font-medium transition-colors hover:text-muted-foreground', focusRing)}>
                            See all
                        </button>
                    ) : null}
                </div>
            </div>
            {FILTERS.map((f) => {
                const shown = list.filter(f.test)
                const days = grouped ? [...new Set(shown.map((a) => a.day))] : [null]
                return (
                    <TabsContent key={f.id} value={f.id} className="mt-3">
                        {shown.length === 0 ? (
                            <p className="border-t border-border/70 py-10 text-center text-[13px] text-muted-foreground">{f.empty}</p>
                        ) : (
                            days.map((day) => (
                                <div key={day ?? 'all'}>
                                    {day ? <h3 className="mt-4 mb-1 text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase first:mt-0">{day}</h3> : null}
                                    <ul className="border-t border-border/70">
                                        {shown
                                            .filter((a) => !day || a.day === day)
                                            .map((a) => (
                                                <ActivityRow key={a.id} entry={a} />
                                            ))}
                                    </ul>
                                </div>
                            ))
                        )}
                    </TabsContent>
                )
            })}
        </Tabs>
    )
}

function ActivityRow({ entry }: { entry: Activity }) {
    const { openIssue, toast, unread, markRead } = useWork()
    const isUnread = unread.includes(entry.id)
    const open = () => (markRead(entry.id), openIssue(entry.issue))
    return (
        <li className="group/row relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-border/70 py-3 sm:grid-cols-[auto_minmax(0,1fr)_9.5rem_auto]">
            {/* Unread: a dot in the gutter that fades once you've read it. */}
            <span aria-hidden className={cn('absolute -start-3 top-1/2 size-1.5 -translate-y-1/2 rounded-full transition-[opacity,scale] duration-300 max-sm:hidden', isUnread ? 'opacity-100' : 'scale-50 opacity-0')} style={{ background: 'var(--wk-accent)' }} />
            <Face person={people[entry.actor]} className="row-span-2 size-[30px] self-center text-[30px] sm:row-span-1" />
            <button type="button" onClick={open} className={cn('min-w-0 cursor-pointer rounded text-start', focusRing)}>
                <span className={cn('block truncate text-[13.5px] leading-5 transition-colors', isUnread ? 'text-foreground' : 'text-foreground/80')}>
                    {isUnread ? <span className="sr-only">Unread: </span> : null}
                    {entry.parts.map((part, i) =>
                        part.strong ? (
                            <span key={i} className="font-medium text-foreground group-hover/row:underline group-hover/row:decoration-foreground/30 group-hover/row:underline-offset-4">
                                {part.text}
                            </span>
                        ) : (
                            <span key={i}>{part.text}</span>
                        )
                    )}
                </span>
                <span className="mt-0.5 block truncate text-[12px] leading-4 text-muted-foreground">
                    {entry.when} · {entry.project}
                </span>
            </button>
            <div className="col-start-2 row-start-2 sm:col-start-auto sm:row-start-auto sm:flex sm:justify-center">
                <KindPill kind={entry.kind} />
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger className={cn(iconButton, 'col-start-3 row-span-2 row-start-1 self-center sm:col-start-auto sm:row-span-1 sm:row-start-auto aria-expanded:bg-foreground/[0.06] aria-expanded:text-foreground')} aria-label="More for this update">
                    <MoreHorizontal aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={open}>Open {entry.issue}</DropdownMenuItem>
                    <DropdownMenuItem disabled={!isUnread} onClick={() => markRead(entry.id)}>
                        Mark as read
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => toast({ message: `Muted ${entry.issue}. No more updates from it.`, action: { label: 'Undo', run: () => toast({ message: `${entry.issue} unmuted` }) } })}>Mute this thread</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </li>
    )
}
