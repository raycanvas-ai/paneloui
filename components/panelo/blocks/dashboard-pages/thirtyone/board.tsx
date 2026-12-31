'use client'

import { type PointerEvent, useLayoutEffect, useRef, useState } from 'react'
import { Banknote, Eye, MailOpen, Phone, Plus, Send } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { brief, dates, countdown, names, daysOf, plural, priceOf, STAGES, type StageId, total, type Film, upNext } from './data'
import { Faces, glass, iconButton, Days, outline, Photo, raise, stillness } from './parts'

/* -------------------------------------------------------------------------- */
/*  A column per stage. A film gets a still once research starts; until then the */
/*  card is its pitch, in one line. Drag a card with the  */
/*  mouse, or press Shift and an arrow on it.                                   */
/* -------------------------------------------------------------------------- */

const EASE = 'cubic-bezier(0.23,1,0.32,1)'
type Spot = { stage: StageId; top: number; box: DOMRect }
type Drag = { id: string; card: HTMLElement; x: number; y: number; ghost: HTMLElement | null }

/** A copy of a card that floats over everything, so a column's edge never clips it on the way. */
function lift(card: HTMLElement, box: DOMRect) {
    const ghost = card.cloneNode(true) as HTMLElement
    ghost.removeAttribute('data-card')
    ghost.setAttribute('aria-hidden', 'true')
    ghost.inert = true
    Object.assign(ghost.style, { position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, margin: '0', zIndex: '60', pointerEvents: 'none', opacity: '1' })
    card.closest('[data-board]')!.append(ghost)
    return ghost
}

export function Board({ view }: { view: string }) {
    const { shown, openFilm, moveTo, startDraft } = useApp()
    const root = useRef<HTMLDivElement>(null)
    const spots = useRef<{ view: string; map: Map<string, Spot> }>({ view, map: new Map() })
    const drag = useRef<Drag | null>(null)
    const dropped = useRef<Drag | null>(null)
    const pressed = useRef(false)
    const [held, setHeld] = useState<string | null>(null)
    const [over, setOver] = useState<StageId | null>(null)

    // Cards travel to where a change put them: across to another column on the ghost, up or down inside one in place.
    useLayoutEffect(() => {
        const map = new Map<string, Spot>()
        const drop = dropped.current
        dropped.current = null
        const move = spots.current.view === view && !stillness()
        for (const card of root.current?.querySelectorAll<HTMLElement>('[data-card]') ?? []) {
            const id = card.dataset.card!
            const spot: Spot = { stage: card.closest<HTMLElement>('[data-stage]')!.dataset.stage as StageId, top: card.offsetTop, box: card.getBoundingClientRect() }
            map.set(id, spot)
            const was = spots.current.map.get(id)
            const flown = drop?.id === id ? drop.ghost : null
            if (!was || !move) flown?.remove()
            else if (flown || was.stage !== spot.stage) {
                const ghost = flown ?? lift(card, was.box)
                card.style.opacity = '0'
                const start = ghost.getBoundingClientRect()
                const by = [spot.box.left - parseFloat(ghost.style.left), spot.box.top - parseFloat(ghost.style.top)]
                const far = Math.hypot(spot.box.left - start.left, spot.box.top - start.top)
                ghost.animate([{ translate: ghost.style.translate || '0px 0px', rotate: ghost.style.rotate || '0deg' }, { translate: `${by[0]}px ${by[1]}px`, rotate: '0deg' }], { duration: Math.min(420, 180 + far * 0.4), easing: EASE, fill: 'forwards' }).finished.finally(() => {
                    ghost.remove()
                    card.style.opacity = ''
                })
            } else if (was.top !== spot.top) card.animate([{ translate: `0 ${was.top - spot.top}px` }, { translate: '0 0' }], { duration: 320, easing: EASE })
        }
        spots.current = { view, map }
    })

    const columnAt = (x: number) => [...root.current!.querySelectorAll<HTMLElement>('[data-stage]')].find((c) => x < c.getBoundingClientRect().right + 8 && x > c.getBoundingClientRect().left - 8)?.dataset.stage as StageId | undefined

    const grab = (e: PointerEvent<HTMLElement>, id: string) => {
        pressed.current = false
        if (e.button || e.pointerType !== 'mouse') return
        const card = e.currentTarget
        drag.current = { id, card, x: e.clientX, y: e.clientY, ghost: null }
        const move = (e: globalThis.PointerEvent) => {
            const d = drag.current!
            const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
            if (!d.ghost) {
                if (Math.hypot(dx, dy) < 5) return
                pressed.current = true
                d.ghost = lift(card, card.getBoundingClientRect())
                d.ghost.style.rotate = '1.5deg'
                d.ghost.style.boxShadow = '0 0 0 1px oklch(0 0 0 / 0.08), 0 16px 32px -8px oklch(0 0 0 / 0.28)'
                setHeld(id)
            }
            d.ghost.style.translate = `${dx}px ${dy}px`
            setOver(columnAt(e.clientX) ?? null)
            const box = root.current!.getBoundingClientRect()
            root.current!.scrollBy({ left: e.clientX > box.right - 60 ? 14 : e.clientX < box.left + 60 ? -14 : 0 })
        }
        const end = (e: globalThis.PointerEvent) => {
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', end)
            window.removeEventListener('pointercancel', end)
            const d = drag.current
            drag.current = null
            if (!d?.ghost) return
            // The next render lands the ghost: in its new column, or back where it came from.
            dropped.current = d
            setHeld(null)
            setOver(null)
            const stage = e.type === 'pointerup' ? columnAt(e.clientX) : undefined
            if (stage) moveTo(id, stage)
        }
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', end)
        window.addEventListener('pointercancel', end)
    }

    return (
        <div ref={root} data-board="" className={cn('flex min-h-0 flex-1 gap-2.5 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 [scrollbar-width:none] max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 sm:px-5', held && 'cursor-grabbing select-none')}>
            {STAGES.map((s, i) => {
                const list = shown.filter((t) => t.stage === s.id)
                const target = over === s.id && held && shown.find((t) => t.id === held)?.stage !== s.id
                return (
                    <section key={s.id} data-stage={s.id} aria-label={s.label} className="flex w-[224px] shrink-0 grow flex-col max-md:w-[calc(100vw-56px)] max-md:grow-0 max-md:snap-start md:max-w-[340px]">
                        <header className="flex h-11 shrink-0 items-center gap-1.5 px-1 text-[13px]">
                            <h2 className="font-medium">{s.label}</h2>
                            <span className="text-muted-foreground tabular-nums">{list.length}</span>
                            {s.id === 'pitch' ? (
                                <button type="button" aria-label="Add a film" aria-haspopup="dialog" onClick={startDraft} className={cn(iconButton, 'size-7 [&_svg]:size-4')}>
                                    <Plus aria-hidden />
                                </button>
                            ) : null}
                            <span className="ms-auto text-muted-foreground tabular-nums">{brief(total(list))}</span>
                        </header>
                        <div className={cn('relative -mx-1 min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain rounded-t-2xl px-1 pt-px pb-5 transition-[background-color] duration-150 [scrollbar-width:none]', target && 'bg-foreground/[0.045]')}>
                            {list.map((t) => (
                                <Card
                                    key={t.id}
                                    film={t}
                                    held={held === t.id}
                                    onGrab={(e) => grab(e, t.id)}
                                    onOpen={() => pressed.current || openFilm(t.id)}
                                    onMove={(by) => {
                                        const to = STAGES[i + by]
                                        if (!to) return
                                        moveTo(t.id, to.id)
                                        requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-card="${t.id}"] button`)?.focus())
                                    }}
                                />
                            ))}
                            {list.length ? null : <p className="rounded-2xl px-3 py-8 text-center text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">Nothing here</p>}
                        </div>
                    </section>
                )
            })}
        </div>
    )
}

const NEXT = { call: Phone, paid: Banknote, mail: Send }

function Card({ film: t, held, onGrab, onOpen, onMove }: { film: Film; held: boolean; onGrab: (e: PointerEvent<HTMLElement>) => void; onOpen: () => void; onMove: (by: 1 | -1) => void }) {
    const { moveTo } = useApp()
    const next = upNext(t)
    const Glyph = next && NEXT[next.kind]
    const fresh = t.stage === 'pitch'
    return (
        <article
            data-card={t.id}
            onPointerDown={onGrab}
            className={cn(
                'group/card relative rounded-2xl bg-card p-1.5 transition-[box-shadow,opacity] duration-200 select-none hover:shadow-[0_0_0_1px_oklch(0_0_0/0.1),0_4px_12px_-2px_oklch(0_0_0/0.1)] has-[[data-open-card]:focus-visible]:ring-2 has-[[data-open-card]:focus-visible]:ring-ring has-[[data-open-card]:focus-visible]:ring-inset dark:hover:shadow-[0_0_0_1px_oklch(1_0_0/0.22)]',
                raise,
                held && 'opacity-35'
            )}>
            {t.photo ? (
                <span className="relative block overflow-hidden rounded-[10px]">
                    <Photo film={t} className="h-[116px] w-full transition-[scale] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover/card:scale-[1.035]" />
                    <span className="absolute start-1.5 top-1.5 flex gap-1">
                        <span className={glass}>{countdown(t)}</span>
                        {t.tag ? <span className={glass}>{t.tag}</span> : null}
                    </span>
                </span>
            ) : null}
            <div className="px-2 pt-2 pb-1.5">
                <h3 className="text-[14px] leading-5 font-medium tracking-[-0.005em]">
                    <button
                        type="button"
                        data-open-card=""
                        aria-haspopup="dialog"
                        aria-keyshortcuts="Shift+ArrowRight Shift+ArrowLeft"
                        onClick={onOpen}
                        onKeyDown={(e) => {
                            if (!e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
                            e.preventDefault()
                            onMove((e.key === 'ArrowRight') === (getComputedStyle(e.currentTarget).direction !== 'rtl') ? 1 : -1)
                        }}
                        className="block w-full cursor-pointer truncate text-start outline-none after:absolute after:inset-0 after:rounded-2xl">
                        {t.title}
                    </button>
                </h3>
                {fresh ? (
                    <p className="mt-0.5 text-[13px] leading-[19px] text-pretty text-muted-foreground">
                        <bdi>“{t.logline}”</bdi>
                    </p>
                ) : (
                    <p className="truncate text-[12.5px] leading-[18px] text-muted-foreground tabular-nums">
                        <bdi>
                            {t.where}, {dates(t)}
                        </bdi>
                    </p>
                )}
                {fresh ? null : (
                    <p className="mt-2.5 flex items-center justify-between gap-3 text-[12px] leading-4 text-muted-foreground tabular-nums">
                        <Days stops={t.stops} day={t.stage === 'production' ? -t.start : undefined} />
                        <bdi className="shrink-0">{t.stage === 'production' ? countdown(t) : plural(daysOf(t.stops), 'day')}</bdi>
                    </p>
                )}
                <p className="mt-2.5 flex items-center gap-2 text-[13px] leading-5">
                    <Faces people={t.people} className="size-[22px]" />
                    <span className="min-w-0 flex-1 truncate text-foreground/80">{names(t.people, t.people.length > 1)}</span>
                    <span className="font-medium tabular-nums">{brief(priceOf(t.stops))}</span>
                </p>
                <div className="mt-2 flex h-8 items-center gap-1.5 border-t border-border/70 pt-1.5 text-[12.5px] leading-4 text-muted-foreground tabular-nums">
                    {fresh ? (
                        <>
                            <MailOpen aria-label="Pitched" className="size-3.5 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">
                                <bdi>{t.since > 1 ? `${t.since} days ago` : t.since ? 'Yesterday' : 'Today'}</bdi>
                            </span>
                            <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => moveTo(t.id, 'research')} className={cn(outline, 'relative z-10 h-7 rounded-lg px-2 text-[12.5px]')}>
                                Start research
                            </button>
                        </>
                    ) : next && Glyph ? (
                        <span className={cn('flex min-w-0 items-center gap-1.5', next.late && 'font-medium text-(--late)')}>
                            <Glyph aria-hidden className="size-3.5 shrink-0" />
                            <span className="truncate">{next.text}</span>
                        </span>
                    ) : (
                        <span>Nothing planned</span>
                    )}
                    {t.stage === 'budget' && t.budgets[0] ? (
                        <span className="ms-auto flex shrink-0 items-center gap-1">
                            <Eye aria-label="Times opened" className="size-3.5" />
                            {t.budgets[0].opened}
                        </span>
                    ) : null}
                </div>
            </div>
        </article>
    )
}
