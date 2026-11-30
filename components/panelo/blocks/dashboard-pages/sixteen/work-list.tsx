'use client'

import { useEffect, useRef } from 'react'
import { Plus } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { useWork } from './app'
import { focusRing, people, type Relation, STATUSES, type StatusId } from './data'
import { Face, outline, panel, Ring, sectionTitle } from './parts'

const chip = cn(
    'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium text-muted-foreground ring-1 ring-border/70 transition-[background-color,color,box-shadow,scale] duration-150 hover:text-foreground active:scale-[0.97] aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:ring-foreground motion-reduce:transition-none',
    focusRing
)

/** Your issues in one relation (on you, opened by you, watching), grouped by status, with a status filter. */
export function WorkList({ mine, title, empty, status, onStatus }: { mine: Relation; title: string; empty: string; status: StatusId | null; onStatus: (status: StatusId | null) => void }) {
    const { items, flash, newIssue } = useWork()
    const list = items.filter((i) => i.mine.includes(mine))
    const shown = status ? list.filter((i) => i.status === status) : list
    const flashed = useRef<HTMLAnchorElement>(null)

    // After a jump from search or a toast, bring the row into view; its tint fades on its own.
    useEffect(() => {
        if (flash) flashed.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }, [flash])

    return (
        <section aria-labelledby={`wk-${mine}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={`wk-${mine}`} className={sectionTitle}>
                    {title} <span className="font-normal text-muted-foreground tabular-nums">{shown.length}</span>
                </h2>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
                    <button type="button" aria-pressed={status === null} onClick={() => onStatus(null)} className={chip}>
                        All
                    </button>
                    {STATUSES.map((s) => (
                        <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => onStatus(status === s.id ? null : s.id)} className={chip}>
                            {s.label}
                            <span className="tabular-nums opacity-70">{list.filter((i) => i.status === s.id).length}</span>
                        </button>
                    ))}
                </div>
            </div>

            {shown.length === 0 ? (
                <div className={cn(panel, 'mt-4 flex flex-col items-center gap-1 px-6 py-14 text-center')}>
                    <p className="text-[14px] font-medium">{status ? `Nothing ${STATUSES.find((s) => s.id === status)?.label.toLowerCase()} here` : empty}</p>
                    <p className="text-[13px] text-muted-foreground">{status ? 'Clear the filter to see the rest.' : 'New issues you take on show up here.'}</p>
                    {status ? (
                        <button type="button" onClick={() => onStatus(null)} className={cn('mt-3 cursor-pointer rounded text-[13px] font-medium underline-offset-4 hover:underline', focusRing)}>
                            Show all
                        </button>
                    ) : (
                        <button type="button" onClick={() => newIssue()} aria-haspopup="dialog" className={cn(outline, 'mt-3')}>
                            <Plus aria-hidden />
                            New issue
                        </button>
                    )}
                </div>
            ) : (
                // Rows swap in place when the filter changes: remounting the list would blank it for a frame.
                <div className={cn(panel, 'mt-4 overflow-hidden')}>
                    {STATUSES.filter((s) => shown.some((i) => i.status === s.id)).map((s) => {
                        const group = shown.filter((i) => i.status === s.id)
                        return (
                            <div key={s.id}>
                                <h3 className="flex h-9 items-center gap-2 border-b border-border/70 bg-foreground/[0.025] px-4 text-[12.5px] font-medium">
                                    {s.label}
                                    <span className="text-muted-foreground tabular-nums">{group.length}</span>
                                </h3>
                                <ul>
                                    {group.map((item) => {
                                        const on = flash === item.id
                                        return (
                                            <li key={item.id} className="border-b border-border/70 last:border-b-0">
                                                <a
                                                    ref={on ? flashed : undefined}
                                                    href={`#${item.id.toLowerCase()}`}
                                                    data-flash={on || undefined}
                                                    className={cn(
                                                        'flex h-12 items-center gap-3 px-4 transition-[background-color] duration-[1400ms] ease-out hover:bg-foreground/[0.03] hover:duration-150 data-flash:bg-[color-mix(in_oklab,var(--wk-accent)_12%,transparent)] data-flash:duration-200',
                                                        focusRing,
                                                        'focus-visible:ring-inset focus-visible:ring-offset-0'
                                                    )}>
                                                    <Ring count={0} value={item.progress} tone={s.tone} className="size-6 [&>span]:hidden" />
                                                    <span className="w-14 shrink-0 font-mono text-[12px] text-muted-foreground">{item.id}</span>
                                                    <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{item.title}</span>
                                                    <span className="hidden text-[12.5px] text-muted-foreground md:block">{item.project}</span>
                                                    <span className={cn('w-14 shrink-0 text-end text-[12.5px] tabular-nums', item.due === 'Today' ? 'font-medium text-[color-mix(in_oklab,var(--wk-accent)_68%,var(--foreground))]' : 'text-muted-foreground')}>{item.due}</span>
                                                    <Face person={people[item.assignee]} className="size-6 text-[24px]" />
                                                    <span className="sr-only">Assignee {people[item.assignee].name}</span>
                                                </a>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        )
                    })}
                </div>
            )}
        </section>
    )
}
