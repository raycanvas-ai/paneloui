'use client'

import { type KeyboardEvent, useMemo, useRef, useState } from 'react'

import { cn } from '@/components/panelo/lib/utils'

import { compact, type Deal, dueOf, isOpen, isOverdue, money, plural, QUARTER, shortDate, type StageId, STAGES, sum, weighted } from './data'
import { Due, focusRing, hue, Ring, StageDot, STEP_ICON } from './parts'

/* -------------------------------------------------------------------------- */
/*  The pipeline at a glance: what's open in one line, the quarter's target    */
/*  as a meter, then the strip. In the strip every deal is a block as wide as  */
/*  its value and filled as high as its chance of winning, so the solid area   */
/*  is what the pipeline is worth. Blocks travel when a deal changes stage.    */
/* -------------------------------------------------------------------------- */

export function Overview({ deals, target, onOverdue, ...strip }: { deals: Deal[]; target: number; onOverdue: () => void } & Omit<StripProps, 'deals'>) {
    const open = deals.filter(isOpen)
    const late = deals.filter(isOverdue).length
    return (
        <section aria-label="Pipeline" className="px-4 pt-5 pb-2 sm:px-5 @min-[980px]/main:pb-5">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
                <div className="min-w-0">
                    <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.02em] text-balance tabular-nums">
                        {compact(sum(open))} <span className="text-muted-foreground">in {plural(open.length, 'open deal')}</span>
                    </h2>
                    <p className="mt-0.5 text-[13.5px] leading-5 text-muted-foreground tabular-nums">
                        <span className="text-foreground">{compact(weighted(open))}</span> likely to land
                        {late ? (
                            <>
                                {' · '}
                                <button type="button" onClick={onOverdue} className={cn('relative cursor-pointer rounded-[4px] font-medium text-(--late) underline-offset-[3px] before:absolute before:-inset-x-1 before:-inset-y-2 hover:underline', focusRing)}>
                                    <bdi>{plural(late, 'step')} overdue</bdi>
                                </button>
                            </>
                        ) : null}
                    </p>
                </div>
                <Target deals={deals} target={target} />
            </div>
            <Strip deals={deals} {...strip} />
        </section>
    )
}

/* --------------------------------- Target --------------------------------- */

const TICKS = 60

/** The quarter's target in ticks: won is solid, what the open deals should add is tinted, and a caret marks today. */
function Target({ deals, target }: { deals: Deal[]; target: number }) {
    const won = sum(deals.filter((d) => !isOpen(d)))
    const likely = won + weighted(deals.filter((d) => isOpen(d) && d.close <= QUARTER.end))
    const today = -QUARTER.start / (QUARTER.end - QUARTER.start)
    const at = (n: number) => Math.round((n / target) * TICKS)
    return (
        <div className="w-full text-[12.5px] leading-4 text-muted-foreground tabular-nums sm:w-[384px]">
            <p className="flex items-center gap-x-3">
                <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-2 rounded-[2.5px] bg-(--st-won)" />
                    <span>
                        <span className="font-medium text-foreground">{compact(won)}</span> won
                    </span>
                </span>
                <span className="flex items-center gap-1.5">
                    <span aria-hidden className="size-2 rounded-[2.5px] bg-(--st-won)/35" />
                    <span>
                        <span className="font-medium text-foreground">{compact(likely)}</span> likely
                    </span>
                </span>
                <span className="ms-auto">
                    {QUARTER.label} target <span className="font-medium text-foreground">{compact(target)}</span>
                </span>
            </p>
            <div role="meter" aria-label={`${QUARTER.label} target`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(won, target)} aria-valuetext={`${money(won)} won of ${money(target)}, ${money(likely)} likely`} className="mt-2 flex h-3.5 gap-[2px]">
                {Array.from({ length: TICKS }, (_, i) => (
                    <span
                        key={i}
                        className={cn('min-w-0 flex-1 rounded-[1.5px] transition-[background-color] duration-300 motion-reduce:transition-none', i < at(won) ? 'bg-(--st-won)' : i < at(likely) ? 'bg-(--st-won)/35' : 'bg-foreground/[0.08]')}
                        style={{ transitionDelay: `${(i % 20) * 8}ms` }}
                    />
                ))}
            </div>
            <p className="relative mt-1.5 h-4 text-[12px]">
                <span className="absolute flex -translate-x-1/2 items-center rtl:translate-x-1/2" style={{ insetInlineStart: `${today * 100}%` }}>
                    <span aria-hidden className="absolute -top-1.5 left-1/2 -translate-x-1/2 border-x-[3.5px] border-b-4 border-x-transparent border-b-foreground/70" />
                    today
                </span>
                <span className="absolute end-0"><bdi>{QUARTER.end} days left</bdi></span>
            </p>
        </div>
    )
}

/* ---------------------------------- Strip --------------------------------- */

const GAP = 8
/** No stage gets less of the strip than this, so a small or empty one keeps its label. */
const FLOOR = 0.105

type StripProps = {
    deals: Deal[]
    /** The deals the table is showing. The rest step back. */
    lit: ReadonlySet<string>
    /** The deal under the pointer, here or in the table. */
    hot: string | null
    onHot: (id: string | null) => void
    stage: StageId | null
    onStage: (id: StageId | null) => void
    onOpen: (id: string) => void
}

function Strip({ deals, lit, hot, onHot, stage, onStage, onOpen }: StripProps) {
    const root = useRef<HTMLDivElement>(null)
    const [reading, setReading] = useState(false)
    const [cursor, setCursor] = useState<string | null>(null)

    const { groups, blocks } = useMemo(() => {
        const all = sum(deals) || 1
        const sized = STAGES.map((s) => {
            const mine = deals.filter((d) => d.stage === s.id).sort((a, b) => b.value - a.value)
            return { ...s, deals: mine, total: sum(mine), weight: Math.max(sum(mine) / all, FLOOR) }
        })
        const scale = sized.reduce((n, s) => n + s.weight, 0)
        const inner = `(100% - ${GAP * (STAGES.length - 1)}px)`
        let x = 0
        const groups = sized.map((s, i) => {
            const start = x
            const share = s.weight / scale
            x += share
            return { ...s, start, share, left: `calc(${inner} * ${start} + ${i * GAP}px)`, width: `calc(${inner} * ${share})` }
        })
        const blocks = groups.flatMap((s, i) => {
            let from = s.start
            return s.deals.map((deal, n) => {
                const share = (deal.value / (s.total || 1)) * s.share
                const left = `calc(${inner} * ${from} + ${i * GAP}px)`
                const middle = `calc(${inner} * ${from + share / 2} + ${i * GAP}px)`
                from += share
                const last = n === s.deals.length - 1
                return { deal, left, middle, first: n === 0, last, width: `calc(${inner} * ${share} - ${last ? 0 : 2}px)` }
            })
        })
        return { groups, blocks }
    }, [deals])

    const shown = reading ? blocks.find((b) => b.deal.id === hot) : undefined
    const entry = blocks.some((b) => b.deal.id === cursor) ? cursor : blocks[0]?.deal.id

    // One Tab stop; the arrow keys walk the blocks.
    const onKeyDown = (e: KeyboardEvent) => {
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
        const step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0
        if (!step) return
        e.preventDefault()
        const i = blocks.findIndex((b) => b.deal.id === entry)
        const next = blocks[(i + step + blocks.length) % blocks.length]
        root.current?.querySelector<HTMLElement>(`[data-block="${next.deal.id}"]`)?.focus()
    }

    const pick = (id: StageId) => onStage(stage === id ? null : id)
    const label = 'cursor-pointer items-center gap-1.5 rounded-md text-start text-[13px] leading-5 transition-opacity duration-150 aria-[pressed=false]:data-[quiet]:opacity-45'

    return (
        <div className="mt-6">
            <div className="relative hidden h-5 @min-[980px]/main:block">
                {groups.map((s) => (
                    <button
                        key={s.id}
                        type="button"
                        aria-pressed={stage === s.id}
                        data-quiet={stage && stage !== s.id ? '' : undefined}
                        onClick={() => pick(s.id)}
                        style={{ insetInlineStart: s.left, maxWidth: s.width }}
                        className={cn('absolute flex before:absolute before:-inset-y-1.5 before:inset-x-0 hover:[&>span]:text-foreground transition-[inset-inline-start,opacity] duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none', label, focusRing)}>
                        <StageDot id={s.id} />
                        <span className="truncate font-medium">{s.label}</span>
                        <span className="text-muted-foreground tabular-nums transition-colors duration-150">{compact(s.total)}</span>
                    </button>
                ))}
            </div>

            <div ref={root} role="group" aria-label="Deals by stage. Width is value, height is the chance of winning." onKeyDown={onKeyDown} onPointerLeave={() => (setReading(false), onHot(null))} className="relative h-14 @min-[980px]/main:mt-2">
                {groups.map((s) => (s.deals.length ? null : <span key={s.id} aria-hidden style={{ insetInlineStart: s.left, width: s.width }} className="absolute inset-y-0 rounded-lg border border-dashed border-foreground/15" />))}
                {blocks.map(({ deal, left, width, first, last }, i) => (
                    <button
                        key={deal.id}
                        type="button"
                        data-block={deal.id}
                        tabIndex={deal.id === entry ? 0 : -1}
                        aria-label={`${deal.company}, ${money(deal.value)}, ${chance(deal)}${deal.step ? `. Next: ${deal.step.text}, ${dueOf(deal.step)}` : ''}`}
                        onClick={() => onOpen(deal.id)}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && (setReading(true), onHot(deal.id))}
                        onFocus={(e) => {
                            setCursor(deal.id)
                            if (e.currentTarget.matches(':focus-visible')) (setReading(true), onHot(deal.id))
                        }}
                        onBlur={() => (setReading(false), onHot(null))}
                        style={{ insetInlineStart: left, width, transitionDelay: `0ms, 0ms, ${i * 12}ms, 0ms`, ['--c' as string]: hue(deal.stage) }}
                        className={cn(
                            'absolute inset-y-0 cursor-pointer overflow-hidden rounded-[3px] bg-(--c)/22 outline-none focus-visible:z-10 focus-visible:opacity-100 focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-[1.5px] focus-visible:ring-offset-card',
                            'origin-bottom transition-[inset-inline-start,width,scale,opacity] ease-[cubic-bezier(0.77,0,0.175,1)] [transition-duration:500ms,500ms,500ms,150ms] motion-reduce:transition-none starting:scale-y-0',
                            first && 'rounded-s-[5px] @min-[640px]/main:rounded-s-lg',
                            last && 'rounded-e-[5px] @min-[640px]/main:rounded-e-lg',
                            !lit.has(deal.id) && 'opacity-25',
                            hot === deal.id && 'z-10 opacity-100 ring-[1.5px] ring-foreground ring-offset-[1.5px] ring-offset-card'
                        )}>
                        <span aria-hidden className="absolute inset-x-0 bottom-0 bg-(--c) transition-[height,background-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" style={{ height: `${deal.win}%` }} />
                    </button>
                ))}

                {/* The card slides from block to block; its arrow stays on the block even where the card stops at an edge. */}
                {shown ? (
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(100%+12px)] z-30 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0">
                        <div style={{ insetInlineStart: `clamp(140px, ${shown.middle}, 100% - 140px)` }} className={cn('absolute w-[280px] -translate-x-1/2 rounded-xl bg-popover text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 rtl:translate-x-1/2 dark:ring-foreground/15', glide)}>
                            <DealCard deal={shown.deal} />
                        </div>
                        <span style={{ insetInlineStart: `clamp(18px, ${shown.middle}, 100% - 18px)` }} className={cn('absolute -top-[5px] size-2.5 -translate-x-1/2 rotate-45 rounded-tl-[2px] border-t border-l border-foreground/10 bg-popover rtl:translate-x-1/2 dark:border-foreground/15', glide)} />
                    </div>
                ) : null}
            </div>

            {/* Too narrow for a label over each stage: the same six, as a grid of toggles. */}
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0.5 @min-[460px]/main:grid-cols-3 @min-[980px]/main:hidden">
                {groups.map((s) => (
                    <button key={s.id} type="button" aria-pressed={stage === s.id} data-quiet={stage && stage !== s.id ? '' : undefined} onClick={() => pick(s.id)} className={cn('flex h-8 min-w-0', label, focusRing)}>
                        <StageDot id={s.id} />
                        <span className="truncate font-medium">{s.label}</span>
                        <span className="ms-auto text-muted-foreground tabular-nums">{compact(s.total)}</span>
                    </button>
                ))}
            </div>
        </div>
    )
}

const glide = 'transition-[inset-inline-start] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none'
const chance = (d: Deal) => (isOpen(d) ? `${d.win}% likely to win` : 'Won')

/** A block, read out: what it's worth, how likely and by when, then what happens next. */
function DealCard({ deal: d }: { deal: Deal }) {
    const Glyph = d.step && STEP_ICON[d.step.kind]
    return (
        <>
            <div className="px-3 pt-2.5 pb-2">
                <p className="flex items-baseline justify-between gap-3 font-medium tabular-nums">
                    <bdi className="truncate">{d.company}</bdi>
                    {money(d.value)}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground tabular-nums">
                    <Ring win={d.win} stage={d.stage} />
                    <bdi>{chance(d)}</bdi>
                    <span className="ms-auto">
                        {isOpen(d) ? 'Closes' : 'Closed'} {shortDate(d.close)}
                    </span>
                </p>
            </div>
            <p className="flex h-9 items-center gap-1.5 border-t border-border/70 px-3 text-[12.5px]">
                {Glyph ? <Glyph aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /> : null}
                <span className={cn('truncate', !d.step && 'text-muted-foreground')}>{d.step?.text ?? 'No next step yet'}</span>
                {d.step ? <Due step={d.step} className="ms-auto" /> : null}
            </p>
        </>
    )
}
