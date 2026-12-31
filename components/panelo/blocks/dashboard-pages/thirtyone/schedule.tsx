'use client'

import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'
import { Check, CircleDashed, Minus, Plus } from '@keyline-icons/react'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { dateOf, clearedOf, isWeekend, money, monthOf, daysOf, plural, priceOf, shortDay, type Stop, type Film, weekday } from './data'
import { menuItem, nth, popup, raise, WAY } from './parts'

/* -------------------------------------------------------------------------- */
/*  The shoot, drawn to scale: a block per place, as wide as its days, under   */
/*  the dates they fall on. Take hold of the train between two places and      */
/*  drag: a day leaves one and joins the other, and the budget follows as you  */
/*  go. Letting go keeps it, with Undo. Arrow keys on the train do the same,   */
/*  and a place opens a menu that clears it or gives it a day more or less.    */
/* -------------------------------------------------------------------------- */

const shift = (stops: Stop[], i: number, by: number) => stops.map((s, k) => (k === i ? { ...s, days: s.days + by } : k === i + 1 ? { ...s, days: s.days - by } : s))

export function Schedule({ film: t, draft, onDraft }: { film: Film; draft: Stop[] | null; onDraft: (stops: Stop[] | null) => void }) {
    const { setStops } = useApp()
    const track = useRef<HTMLDivElement>(null)
    const drag = useRef<{ x: number; i: number; step: number; stops: Stop[] } | null>(null)
    const [grip, setGrip] = useState<number | null>(null)
    const stops = draft ?? t.stops
    const days = daysOf(stops)
    const by = priceOf(stops) - priceOf(t.stops)
    const settled = t.stage === 'production'

    const grab = (e: PointerEvent<HTMLButtonElement>, i: number) => {
        if (e.button) return
        const box = track.current!.getBoundingClientRect()
        const dir = getComputedStyle(track.current!).direction === 'rtl' ? -1 : 1
        drag.current = { x: e.clientX, i, step: (box.width / days) * dir, stops: t.stops }
        e.currentTarget.setPointerCapture(e.pointerId)
        setGrip(i)
    }
    const move = (e: PointerEvent) => {
        const d = drag.current
        if (!d) return
        const [a, b] = [d.stops[d.i].days, d.stops[d.i + 1].days]
        const by = Math.max(1 - a, Math.min(b - 1, Math.round((e.clientX - d.x) / d.step)))
        onDraft(by ? shift(d.stops, d.i, by) : null)
    }
    const drop = () => {
        const d = drag.current
        drag.current = null
        setGrip(null)
        if (d && draft) keep(draft, d.i)
        onDraft(null)
    }
    const keep = (next: Stop[], i: number) => {
        const more = next[i].days > t.stops[i].days ? i : i + 1
        setStops(t.id, next, `${plural(next[more].days, 'day')} for ${next[more].place}`)
    }
    const nudge = (e: KeyboardEvent, i: number) => {
        const forward = getComputedStyle(track.current!).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        const by = e.key === forward || e.key === 'ArrowUp' ? 1 : e.key.startsWith('Arrow') ? -1 : 0
        if (!by) return
        e.preventDefault()
        const next = shift(t.stops, i, by)
        if (next[i].days > 0 && next[i + 1].days > 0) keep(next, i)
    }

    let day = t.start
    return (
        <section aria-label="Schedule">
            <div className="flex min-h-7 items-center justify-between gap-3">
                <h3 className="text-[14px] leading-5 font-semibold tracking-[-0.01em]">Schedule</h3>
                <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground tabular-nums">
                    {draft && by ? (
                        <span className="font-medium text-(--brand-ink)">
                            {by > 0 ? '+' : '−'}
                            {money(Math.abs(by))}
                        </span>
                    ) : (
                        <bdi>
                            {clearedOf(stops)} of {days} days are cleared
                        </bdi>
                    )}
                </p>
            </div>

            {/* A day never gets narrower than its date and a name can bear; past that the strip scrolls. */}
            <div data-drawer-no-drag="" data-base-ui-swipe-ignore="" className="-mx-5 mt-2 overflow-x-auto overscroll-x-contain px-5 select-none [scrollbar-width:none] @min-[560px]/pane:-mx-6 @min-[560px]/pane:px-6">
                <div style={{ minWidth: days * 38 }}>
                    <div aria-hidden className="flex h-5 text-[11px] leading-4 tabular-nums">
                        {Array.from({ length: days }, (_, i) => {
                            const d = t.start + i
                            const month = i === 0 || dateOf(d) === 1
                            return (
                                <span key={i} className={cn('min-w-0 flex-1 text-center whitespace-nowrap', isWeekend(d) ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                                    {month ? `${monthOf(d)} ` : null}
                                    {dateOf(d)}
                                </span>
                            )
                        })}
                    </div>
                    <div ref={track} className="relative flex h-[68px]">
                        {stops.map((s, i) => {
                            const from = day
                            day += s.days
                            const way = i ? WAY[s.by ?? 'car'] : null
                            return (
                                <div key={i} className="relative min-w-0 transition-[flex-grow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" style={{ flex: `${s.days} 1 0%` }}>
                                    <Place stop={s} from={from} last={i === stops.length - 1} film={t} index={i} settled={settled} />
                                    {way ? (
                                        <button
                                            type="button"
                                            role="slider"
                                            disabled={settled}
                                            aria-label={`Days in ${stops[i - 1].place} before ${s.place}`}
                                            aria-valuemin={1}
                                            aria-valuemax={stops[i - 1].days + s.days - 1}
                                            aria-valuenow={stops[i - 1].days}
                                            aria-valuetext={`${plural(stops[i - 1].days, 'day')}, then ${s.place} ${way.label.toLowerCase()} for ${s.days}`}
                                            onPointerDown={(e) => grab(e, i - 1)}
                                            onPointerMove={move}
                                            onPointerUp={drop}
                                            onPointerCancel={drop}
                                            onKeyDown={(e) => nudge(e, i - 1)}
                                            className={cn(
                                                'absolute start-0 top-1/2 z-10 grid size-7 -translate-y-1/2 touch-none place-items-center rounded-full bg-card text-foreground/75 outline-none ltr:-translate-x-1/2 rtl:translate-x-1/2 [&_svg]:size-[15px]',
                                                'transition-[scale,background-color,color] duration-150 before:absolute before:-inset-x-1.5 before:-inset-y-5 enabled:cursor-ew-resize enabled:hover:scale-110 enabled:hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                                                raise,
                                                grip === i - 1 && 'scale-110 bg-(--brand) text-(--on-brand) hover:text-(--on-brand)'
                                            )}>
                                            <way.icon aria-hidden />
                                        </button>
                                    ) : null}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </section>
    )
}

function Place({ stop: s, from, last, film: t, index, settled }: { stop: Stop; from: number; last: boolean; film: Film; index: number; settled: boolean }) {
    const { setStops } = useApp()
    const set = (patch: Partial<Stop>, text: string) => setStops(t.id, t.stops.map((x, i) => (i === index ? { ...x, ...patch } : x)), text)
    return (
        <Menu>
            <MenuTrigger
                disabled={settled}
                aria-label={`${s.place}, ${plural(s.days, 'day')} from ${weekday(from)}, ${shortDay(from)}. ${s.cleared ? 'Cleared to film' : 'Not cleared yet'}`}
                className={cn(
                    'absolute inset-y-0 start-0 flex min-w-0 flex-col justify-center overflow-hidden rounded-[10px] text-start outline-none transition-[background-color,box-shadow] duration-150 enabled:cursor-pointer focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                    last ? 'end-0' : 'end-1',
                    index ? 'ps-[22px]' : 'ps-3',
                    last ? 'pe-2' : 'pe-4',
                    s.cleared ? 'bg-(--brand-soft) enabled:hover:bg-(--brand-mid) data-open:bg-(--brand-mid)' : 'bg-card shadow-[inset_0_0_0_1px_var(--border)] enabled:hover:bg-(--well) data-open:bg-(--well)'
                )}>
                <span className="block w-full truncate text-[13px] leading-5 font-medium">{s.place}</span>
                <span className={cn('flex w-full items-center gap-1 text-[12px] leading-4 whitespace-nowrap tabular-nums', s.cleared ? 'text-(--brand-ink)' : 'text-muted-foreground')}>
                    {s.cleared ? <Check aria-hidden className="size-3.5 shrink-0" /> : <CircleDashed aria-hidden className="size-3.5 shrink-0" />}
                    <bdi className="truncate">
                        {s.days}
                        <span className="@max-[560px]/pane:hidden">{s.cleared ? ' cleared' : ' to clear'}</span>
                    </bdi>
                </span>
            </MenuTrigger>
            <MenuContent align="start" sideOffset={6} className={cn(popup, 'w-56')}>
                <p className="px-2 pt-1.5 pb-1 text-[12px] leading-4 text-muted-foreground tabular-nums">
                    {shortDay(from)}
                    {s.days > 1 ? ` – ${shortDay(from + s.days - 1)}` : ''}, {money(s.rate)} a day
                </p>
                <MenuItem onSelect={() => set({ cleared: !s.cleared }, s.cleared ? `${s.place} is no longer cleared` : `${s.place} is cleared`)} className={menuItem} style={nth(0)}>
                    {s.cleared ? <CircleDashed aria-hidden /> : <Check aria-hidden />}
                    {s.cleared ? 'Not cleared after all' : 'Mark as cleared'}
                </MenuItem>
                <MenuItem disabled={daysOf(t.stops) >= 21} onSelect={() => set({ days: s.days + 1 }, `${plural(s.days + 1, 'day')} for ${s.place}`)} className={menuItem} style={nth(1)}>
                    <Plus aria-hidden />
                    One day more
                </MenuItem>
                <MenuItem disabled={s.days < 2} onSelect={() => set({ days: s.days - 1 }, `${plural(s.days - 1, 'day')} for ${s.place}`)} className={menuItem} style={nth(2)}>
                    <Minus aria-hidden />
                    One day less
                </MenuItem>
            </MenuContent>
        </Menu>
    )
}
