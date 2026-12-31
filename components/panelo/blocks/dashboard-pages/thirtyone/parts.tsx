'use client'

import { type ComponentType, type CSSProperties, type ReactNode, type SVGProps, useLayoutEffect, useRef } from 'react'
import { Car, Check, Footprints, Plane, Ship, TrainFront } from '@keyline-icons/react'
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from '@ui-sdk/react/menu'

import { cn } from '@/components/panelo/lib/utils'

import { dateOf, initials, monthOf, type Person, PRODUCER_IDS, PRODUCERS, type Stop, type Film, type Way } from './data'

/* -------------------------------------------------------------------------- */
/*  The page kit. The photos bring the colour, so everything round them is     */
/*  white, ink and one indigo: the button to press, and a day that's cleared. */
/*  Red is money that's late. Radii nest: a 16px card holds a 10px photo 6px   */
/*  in from its edge.                                                          */
/* -------------------------------------------------------------------------- */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>

/** Change `--brand` to re-theme the page. The rest is made from it. */
export const palette = cn(
    '[--brand:oklch(from_var(--tone-violet-solid)_0.5_0.215_278)] dark:[--brand:oklch(from_var(--tone-violet-solid)_0.55_0.2_278)] [--on-brand:white]',
    '[--brand-ink:oklch(from_var(--brand)_0.46_0.2_h)] dark:[--brand-ink:oklch(from_var(--brand)_0.8_0.1_h)]',
    '[--brand-mid:oklch(from_var(--brand)_0.89_0.055_h)] dark:[--brand-mid:oklch(from_var(--brand)_0.37_0.09_h)]',
    '[--brand-soft:oklch(from_var(--brand)_0.96_0.02_h)] dark:[--brand-soft:oklch(from_var(--brand)_0.28_0.055_h)]',
    '[--late:oklch(from_var(--destructive)_0.54_0.21_25)] dark:[--late:oklch(from_var(--destructive)_0.76_0.14_22)]',
    '[--ground:color-mix(in_oklab,var(--foreground)_4%,var(--background))]',
    '[--well:color-mix(in_oklab,var(--foreground)_3.5%,var(--card))]',
    // Quiet text on the greys, where the muted token drops under 4.5:1.
    '[--quiet:color-mix(in_oklab,var(--foreground)_62%,var(--card))]'
)

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
/** Focus drawn inside, for anything in a scroller that would clip a ring outside. */
export const insetFocus = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
export const raise = 'shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_-1px_oklch(0_0_0/0.08),0_2px_4px_oklch(0_0_0/0.03)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]'
export const press = 'active:not-disabled:scale-[0.97] motion-reduce:transition-none'

const control = cn('inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale,opacity] duration-150 ease-out disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0', press, focusRing)
export const primary = cn(control, 'bg-(--brand) px-3.5 text-(--on-brand) shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0_0_0/0.15)] hover:bg-[oklch(from_var(--brand)_calc(l-0.035)_c_h)]')
export const outline = cn(control, 'bg-card px-3 text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))] data-open:bg-[color-mix(in_oklab,var(--foreground)_5%,var(--card))] [&_svg]:text-foreground/60', raise)
export const squareButton = cn(outline, 'w-9 px-0')
/** A text button in the accent: the way in to something beside a heading or a fact. */
export const link = cn('inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium whitespace-nowrap text-(--brand-ink) transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-(--brand-soft) disabled:pointer-events-none disabled:opacity-45 data-open:bg-(--brand-soft) [&_svg]:size-4', press, insetFocus)
export const iconButton = cn('relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/60 transition-[background-color,color,scale,opacity] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-30 data-open:bg-foreground/[0.06] data-open:text-foreground [&_svg]:size-[18px]', press, insetFocus)
export const field = 'h-9 w-full min-w-0 rounded-[10px] bg-card px-3 text-base text-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-invalid:ring-(--late) sm:text-[13.5px] dark:[color-scheme:dark]'
export const chip = 'inline-flex h-[22px] shrink-0 items-center rounded-md px-1.5 text-[12px] leading-none font-medium whitespace-nowrap tabular-nums'
/** A chip on a photo. */
export const glass = 'inline-flex h-[22px] items-center rounded-md bg-black/60 px-1.5 text-[11.5px] leading-none font-medium whitespace-nowrap text-white tabular-nums backdrop-blur-md'

/** Menus grow out of their trigger and their rows follow 18ms apart; they leave faster than they came. */
export const popup = cn(
    'group/pop z-50 max-h-(--available-height) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none dark:ring-foreground/15',
    '[--from:-4px] data-[side=top]:[--from:4px] transition-[opacity,scale,translate,filter] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
    'data-starting-style:translate-y-(--from) data-starting-style:scale-[0.94] data-starting-style:opacity-0 data-starting-style:blur-[2px]',
    'data-closed:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100'
)
export const nth = (i: number) => ({ '--i': i }) as CSSProperties
export const menuItem = cn(
    'flex min-h-8 cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] text-foreground/85 outline-none select-none data-disabled:opacity-45 data-highlighted:bg-foreground/[0.06] data-highlighted:text-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
    'transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] [transition-delay:calc(var(--i,0)*18ms)] group-data-starting-style/pop:translate-y-(--from) group-data-starting-style/pop:opacity-0 motion-reduce:transition-none'
)

export type Option<T extends string> = { id: T; label: string; lead?: ReactNode }
/** A button that opens one list of choices. */
export function Picker<T extends string>({ trigger, label, value, options, onPick, className, align = 'start' }: { trigger: ReactNode; label: string; value: T; options: Option<T>[]; onPick: (v: T) => void; className?: string; align?: 'start' | 'end' }) {
    return (
        <Menu>
            <MenuTrigger aria-label={`${label}: ${options.find((o) => o.id === value)?.label}`} className={className}>
                {trigger}
            </MenuTrigger>
            <MenuContent align={align} sideOffset={6} className={cn(popup, 'w-48')}>
                <MenuRadioGroup aria-label={label} value={value} onValueChange={(v: unknown) => onPick(v as T)}>
                    {options.map((o, i) => (
                        <MenuRadioItem key={o.id} value={o.id} closeOnSelect className={cn(menuItem, 'group/item')} style={nth(i)}>
                            {o.lead}
                            <span className="min-w-0 flex-1 truncate">{o.label}</span>
                            <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
                        </MenuRadioItem>
                    ))}
                </MenuRadioGroup>
            </MenuContent>
        </Menu>
    )
}
export const producerOptions = PRODUCER_IDS.map((id) => ({ id, label: PRODUCERS[id].name, lead: <Face person={PRODUCERS[id]} className="size-5" /> }))

/* ---------------------------------- Marks --------------------------------- */

/** The studio's mark: a reel with its film running out. */
export function SaltboxMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" aria-hidden className={className}>
            <path fill="currentColor" fillRule="evenodd" d="M9.5 2a7.5 7.5 0 1 0 4.4 13.57c.9 1.5 2.3 2.43 4.1 2.43a1 1 0 1 0 0-2c-1.13 0-2-.6-2.6-1.76A7.5 7.5 0 0 0 9.5 2Zm0 2.4a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM5.6 11.2a1.75 1.75 0 1 1 3.03-1.75 1.75 1.75 0 0 1-3.03 1.75Zm7.8 0a1.75 1.75 0 1 1-3.03-1.75 1.75 1.75 0 0 1 3.03 1.75Z" />
        </svg>
    )
}

export const WAY: Record<Way, { icon: Icon; label: string }> = {
    train: { icon: TrainFront, label: 'By train' },
    car: { icon: Car, label: 'By car' },
    ferry: { icon: Ship, label: 'By ferry' },
    plane: { icon: Plane, label: 'By plane' },
    foot: { icon: Footprints, label: 'On foot' },
}

export function Face({ person, letters = 2, className }: { person: Person; letters?: 1 | 2; className?: string }) {
    const shape = cn('size-6 shrink-0 rounded-full', className)
    if (person.face) return <img src={person.face} alt="" width={64} height={64} draggable={false} className={cn(shape, 'bg-muted object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10')} />
    return (
        <span aria-hidden className={cn('grid place-items-center bg-[color-mix(in_oklab,var(--foreground)_8%,var(--card))] text-[9px] leading-none font-semibold tracking-[0.02em] text-foreground/70 select-none', shape)}>
            {initials(person.name).slice(0, letters)}
        </span>
    )
}
/** One face, or two that overlap. */
export function Faces({ people, className }: { people: Person[]; className?: string }) {
    return (
        <span className="flex shrink-0 items-center">
            {people.map((p, i) => (
                <Face key={p.name} person={p} letters={people.length > 1 ? 1 : 2} className={cn('relative', className, people.length > 1 && 'ring-2 ring-card', i && '-ms-1.5')} />
            ))}
        </span>
    )
}

/**
 * A still from the film. Until there is one, the day it would start. The frame does the cropping, because Chrome
 * scales an image cropped by object-fit without smoothing it, and a thumbnail comes out jagged.
 */
export function Photo({ film: t, className }: { film: Film; className?: string }) {
    const y = t.focus ?? 50
    if (t.photo)
        return (
            <span aria-hidden className={cn('relative block overflow-hidden bg-muted [container-type:size] after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_oklch(0_0_0/0.1)] dark:after:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]', className)}>
                <img src={t.photo} alt="" width={640} height={480} draggable={false} style={{ top: `${y}%`, translate: `-50% -${y}%` }} className="absolute left-1/2 aspect-[4/3] h-auto w-[max(100cqw,133.4cqh)] max-w-none object-cover" />
            </span>
        )
    return (
        <span aria-hidden className={cn('grid place-content-center bg-(--well) text-center tabular-nums', className)}>
            <span className="text-[10px] leading-[11px] text-(--quiet)">{monthOf(t.start)}</span>
            <span className="text-[14px] leading-4 font-semibold">{dateOf(t.start)}</span>
        </span>
    )
}

/** A film's days, one tick each, with a gap between places. An indigo one is cleared. In production, the ones behind them are ink. */
export function Days({ stops, day, className }: { stops: Stop[]; day?: number; className?: string }) {
    let n = 0
    return (
        <span aria-hidden className={cn('flex h-2.5 min-w-0 items-stretch gap-[5px]', className)}>
            {stops.map((s, i) => (
                <span key={i} className="flex gap-[2px]">
                    {Array.from({ length: s.days }, (_, k) => {
                        const past = day !== undefined && n++ < day
                        return <span key={k} className={cn('w-[3px] rounded-full transition-colors duration-200', day !== undefined ? (past ? 'bg-foreground' : 'bg-foreground/20') : s.cleared ? 'bg-(--brand)' : 'bg-foreground/20')} />
                    })}
                </span>
            ))}
        </span>
    )
}

/** A round icon in a light disc, in front of a fact. */
export function Disc({ icon: Glyph, className }: { icon: Icon; className?: string }) {
    return (
        <span aria-hidden className={cn('grid size-8 shrink-0 place-items-center rounded-full bg-(--well) text-foreground/65 [&_svg]:size-4', className)}>
            <Glyph />
        </span>
    )
}

/* --------------------------------- Motion --------------------------------- */

export const stillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A pill that glides to whichever row is current. */
export function useGlide(selector: string) {
    const track = useRef<HTMLDivElement>(null)
    const pill = useRef<HTMLSpanElement>(null)
    const place = useRef<() => void>(null)
    useLayoutEffect(() => {
        place.current = () => {
            const t = track.current
            const p = pill.current
            const el = t?.querySelector<HTMLElement>(selector)
            if (!t || !p) return
            if (!el?.offsetParent) return void delete t.dataset.glide
            const a = el.getBoundingClientRect()
            const b = t.getBoundingClientRect()
            Object.assign(p.style, { translate: `${a.left - b.left}px ${a.top - b.top}px`, width: `${a.width}px`, height: `${a.height}px` })
            // Land first, then switch the transition on, so the pill never flies in from the corner.
            void p.offsetWidth
            t.dataset.glide = ''
        }
        const observer = new ResizeObserver(() => place.current?.())
        if (track.current) observer.observe(track.current)
        return () => observer.disconnect()
    }, [selector])
    useLayoutEffect(() => place.current?.())
    return { track, pill }
}

/** Flip the theme without every transition on the page firing at once. */
export function setTheme(dark: boolean) {
    const style = document.createElement('style')
    style.textContent = '*,*::before,*::after{transition:none!important}'
    document.head.appendChild(style)
    document.documentElement.classList.toggle('dark', dark)
    void document.body.offsetHeight
    requestAnimationFrame(() => style.remove())
}
