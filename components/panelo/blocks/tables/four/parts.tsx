'use client'

import { type ComponentType, type CSSProperties, type ReactNode, type SVGProps, useLayoutEffect, useRef } from 'react'
import { Check, FileText, Mail, Monitor, Phone, Users } from '@keyline-icons/react'
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuSubContent, MenuTrigger } from '@ui-sdk/react/menu'

import { useMedia } from '@/components/panelo/hooks/use-media'
import { cn } from '@/components/panelo/lib/utils'

import { type Deal, dueOf, initials, PEOPLE, type PersonId, type StageId, stageOf, type Step, type StepKind } from './data'

/* -------------------------------------------------------------------------- */
/*  The page kit. Colour means one of two things: which stage a deal is in     */
/*  (six hues, set once below), or that something is late (red). Everything    */
/*  else is ink on white. Controls are lifted by a shadow drawn as a border;   */
/*  dividers stay hairlines.                                                   */
/* -------------------------------------------------------------------------- */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>

/** The stage hues, mixed from the theme's tones so they sit at one strength, and the two that are read as text. */
export const palette = cn(
    '[--st-lead:color-mix(in_oklab,var(--foreground)_40%,var(--card))]',
    '[--st-qualified:color-mix(in_oklab,var(--tone-blue-solid)_84%,var(--card))]',
    '[--st-demo:color-mix(in_oklab,var(--tone-violet-solid)_88%,var(--muted-foreground))]',
    '[--st-proposal:color-mix(in_oklab,var(--tone-yellow-solid)_80%,var(--tone-orange-solid))]',
    '[--st-negotiation:color-mix(in_oklab,color-mix(in_oklab,var(--tone-orange-solid)_74%,var(--destructive))_88%,var(--muted-foreground))]',
    '[--st-won:color-mix(in_oklab,var(--tone-green-solid)_84%,black)]',
    '[--late:color-mix(in_oklab,var(--destructive)_88%,var(--foreground))]',
    '[--ground:color-mix(in_oklab,var(--foreground)_4%,var(--background))]'
)
export const hue = (id: StageId) => `var(--st-${id})`

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
/** Focus drawn inside, for rows in a scroller that would clip a ring outside. */
export const insetFocus = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'

export const raise = 'shadow-[0_0_0_1px_oklch(0_0_0/0.08),0_1px_2px_-1px_oklch(0_0_0/0.08)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]'
/** Press feedback is always 0.96. */
export const press = 'active:not-disabled:scale-[0.96] motion-reduce:transition-none'

/** A 32px control. The icon side gets 2px less padding, so the pair sits optically centred. */
export const outline = cn(
    'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-card ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap text-foreground transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))] disabled:pointer-events-none disabled:opacity-45 data-open:bg-[color-mix(in_oklab,var(--foreground)_5%,var(--card))] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground/60',
    raise,
    press,
    focusRing
)
export const primary = cn(
    'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap text-background transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-foreground/85 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0',
    press,
    focusRing
)
export const iconButton = cn(
    'relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/60 transition-[background-color,color,scale,opacity] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-35 data-open:bg-foreground/[0.06] data-open:text-foreground [&_svg]:size-[18px]',
    press,
    focusRing
)

/** Menus grow out of their trigger and their rows follow 18ms apart; they leave faster than they came. */
export const popup = cn(
    'group/pop z-50 max-h-(--available-height) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none dark:ring-foreground/15',
    '[--from:-4px] data-[side=top]:[--from:4px] transition-[opacity,scale,translate,filter] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
    'data-starting-style:translate-y-(--from) data-starting-style:scale-[0.94] data-starting-style:opacity-0 data-starting-style:blur-[2px]',
    'data-closed:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100'
)
const cascade =
    'transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] [transition-delay:calc(var(--i,0)*18ms)] group-data-starting-style/pop:translate-y-(--from) group-data-starting-style/pop:opacity-0 motion-reduce:transition-none'
export const nth = (i: number) => ({ '--i': i }) as CSSProperties

/** A submenu's popup. A phone has no room beside the menu, so there it opens over it instead of off the screen. */
export function SubContent({ children }: { children: ReactNode }) {
    const beside = useMedia('(min-width: 640px)')
    return (
        <MenuSubContent sideOffset={beside ? 4 : -136} className={cn(popup, 'w-48')}>
            {children}
        </MenuSubContent>
    )
}

export const menuItem = cn(
    'flex min-h-8 cursor-default items-center gap-2.5 rounded-lg px-2 text-[13.5px] text-foreground/85 outline-none select-none data-disabled:opacity-45 data-highlighted:bg-foreground/[0.06] data-highlighted:text-foreground data-open:bg-foreground/[0.06] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
    cascade
)
export const menuLabel = 'px-2 pt-1.5 pb-1 text-[12px] leading-4 text-muted-foreground'
export const menuSeparator = '-mx-1 my-1 h-px bg-border/70'

export type Option<T extends string> = { id: T; label: string; lead?: ReactNode; meta?: ReactNode }

/** Radio rows for a menu or a submenu, the chosen one checked at the end. */
export function Choices<T extends string>({ value, options, onPick, label }: { value: T; options: Option<T>[]; onPick: (v: T) => void; label: string }) {
    return (
        <MenuRadioGroup aria-label={label} value={value} onValueChange={(v: unknown) => onPick(v as T)}>
            {options.map((o, i) => (
                <MenuRadioItem key={o.id} value={o.id} closeOnSelect className={cn(menuItem, 'group/item')} style={nth(i)}>
                    {o.lead}
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {o.meta !== undefined ? <span className="text-[12px] text-muted-foreground tabular-nums">{o.meta}</span> : null}
                    <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
                </MenuRadioItem>
            ))}
        </MenuRadioGroup>
    )
}

/** A button that opens one list of choices. */
export function Picker<T extends string>({ trigger, className, menuClassName, align = 'start', side, triggerLabel, ...choices }: { trigger: ReactNode; className?: string; menuClassName?: string; align?: 'start' | 'end'; side?: 'top' | 'bottom'; triggerLabel?: string; value: T; options: Option<T>[]; onPick: (v: T) => void; label: string }) {
    return (
        <Menu>
            <MenuTrigger aria-label={triggerLabel} className={className}>
                {trigger}
            </MenuTrigger>
            <MenuContent align={align} side={side} sideOffset={6} className={cn(popup, 'w-48', menuClassName)}>
                <Choices {...choices} />
            </MenuContent>
        </Menu>
    )
}

/* ---------------------------------- Marks --------------------------------- */

/** The app's mark: a hull over its keel. */
export function KeelMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
            <path d="M1.5 4h13a6.5 6.5 0 0 1-5 6.32V4.9h-3v5.42A6.5 6.5 0 0 1 1.5 4Z" />
            <path d="M6.5 11.6h3L8 14.5z" />
        </svg>
    )
}

/** Company marks, drawn in ink on a quiet tile so a full table never turns into a row of app icons. */
const MARKS = [
    'M3 3h4l5 5-5 5H3l5-5z',
    'M6 2h4v4h4v4h-4v4H6v-4H2V6h4z',
    'M8 3a5 5 0 0 1 5 5H3a5 5 0 0 1 5-5ZM3 10h10v2.5H3z',
    'M8 1.8 13.4 5v6L8 14.2 2.6 11V5zM8 5.4 5.7 6.7v2.6L8 10.6l2.3-1.3V6.7z',
    'M3 13V9.5h3.3V6.2h3.4V3H13v10z',
    'M2 4h8l4 4H6zM2 9h8l4 4H6z',
    'M2.5 13V8a5.5 5.5 0 0 1 11 0v5H10V8a2 2 0 0 0-4 0v5z',
    'M8 1.5 14.5 8 8 14.5 1.5 8z',
    'M8 1.5c.6 4 2.5 5.9 6.5 6.5-4 .6-5.9 2.5-6.5 6.5-.6-4-2.5-5.9-6.5-6.5 4-.6 5.9-2.5 6.5-6.5Z',
    'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Zm0 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
    'M2.5 3h11v2.6h-11zM2.5 6.7H10v2.6H2.5zM2.5 10.4h11V13h-11z',
    'M3 3h10v10H3zm3.2 3.2v3.6h3.6V6.2z',
    'M8 2.5 14 13H2z',
    'M3 3h10A10 10 0 0 1 3 13z',
    'M5.5 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm5 0a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z',
    'M3 13V8a5 5 0 0 1 5-5h5v5a5 5 0 0 1-5 5z',
    'M3 3h4v10H3zM9 6h4v7H9z',
    'M2.5 3 8 8l5.5-5v10L8 8l-5.5 5z',
    'M2 13 6 4l2.6 5L10 7l4 6z',
    'M4.5 2.5a2 2 0 0 1 2 2v7a2 2 0 1 1-4 0v-7a2 2 0 0 1 2-2Zm7 0a2 2 0 0 1 2 2v7a2 2 0 1 1-4 0v-7a2 2 0 0 1 2-2Z',
    'M8 1.5c3 3.4 4.8 5.6 4.8 8a4.8 4.8 0 0 1-9.6 0c0-2.4 1.8-4.6 4.8-8Z',
    'M2 8a6 6 0 0 1 12 0zM5 10h6a3 3 0 0 1-6 0z',
]
export function Mark({ deal, className }: { deal: Pick<Deal, 'mark' | 'company'>; className?: string }) {
    return (
        <span aria-hidden className={cn('grid size-7 shrink-0 place-items-center rounded-lg bg-foreground/[0.05] text-[12px] font-semibold text-foreground/80 ring-1 ring-foreground/[0.06] ring-inset', className)}>
            {deal.mark === null ? (
                deal.company[0]?.toUpperCase()
            ) : (
                <svg viewBox="0 0 16 16" fill="currentColor" fillRule="evenodd" className="size-1/2">
                    <path d={MARKS[deal.mark % MARKS.length]} />
                </svg>
            )}
        </span>
    )
}

/** A teammate as initials on a quiet disc. */
export function Face({ id, name, className }: { id?: PersonId; name?: string; className?: string }) {
    return (
        <span aria-hidden className={cn('grid size-[22px] shrink-0 place-items-center rounded-full bg-foreground/[0.07] text-[9px] leading-none font-semibold tracking-[0.02em] text-foreground/70', className)}>
            {initials(name ?? PEOPLE[id!].name)}
        </span>
    )
}

export function StageDot({ id, className }: { id: StageId; className?: string }) {
    return <span aria-hidden className={cn('size-2 shrink-0 rounded-full', className)} style={{ background: hue(id) }} />
}
export const stageOptions = (stages: { id: StageId; label: string }[]): Option<StageId>[] => stages.map((s) => ({ id: s.id, label: s.label, lead: <StageDot id={s.id} className="mx-1" /> }))
export function StageName({ id }: { id: StageId }) {
    return (
        <>
            <StageDot id={id} />
            {stageOf(id).label}
        </>
    )
}

export const STEP_ICON: Record<StepKind, Icon> = { call: Phone, email: Mail, meeting: Users, demo: Monitor, doc: FileText }

/** When a step is due. Late is the one that shouts; today is ink; the rest wait in grey. */
export function Due({ step, className }: { step: Pick<Step, 'due' | 'time'>; className?: string }) {
    return (
        <span className={cn('inline-flex h-5 shrink-0 items-center rounded-md text-[12px] whitespace-nowrap tabular-nums', step.due < 0 ? 'bg-(--late)/10 px-1.5 font-medium text-(--late)' : step.due === 0 ? 'bg-foreground/[0.06] px-1.5 font-medium text-foreground' : 'text-muted-foreground', className)}>
            <bdi>{dueOf(step)}</bdi>
        </span>
    )
}

/** The chance of winning as a ring, in the deal's stage hue. */
export function Ring({ win, stage, className }: { win: number; stage: StageId; className?: string }) {
    const length = 2 * Math.PI * 5.5
    return (
        <svg viewBox="0 0 14 14" fill="none" aria-hidden className={cn('size-3.5 shrink-0 -rotate-90', className)} strokeWidth="2.25">
            <circle cx="7" cy="7" r="5.5" className="stroke-foreground/12" />
            <circle cx="7" cy="7" r="5.5" stroke={hue(stage)} strokeDasharray={length} strokeDashoffset={length * (1 - win / 100)} className="transition-[stroke-dashoffset,stroke] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none" />
        </svg>
    )
}

/** Twelve weeks of touches: a column a week, a dot per touch up to four, the last three weeks in full ink. */
export function Touches({ weeks, className, dot = 3, gap = 2 }: { weeks: number[]; className?: string; dot?: number; gap?: number }) {
    const pitch = dot + gap
    return (
        <svg width={weeks.length * pitch - gap} height={4 * pitch - gap} role="img" aria-label={`${weeks.reduce((a, b) => a + b, 0)} touches in ${weeks.length} weeks`} className={cn('shrink-0 rtl:-scale-x-100', className)}>
            {weeks.flatMap((n, x) =>
                [0, 1, 2, 3].map((y) => <rect key={`${x}-${y}`} x={x * pitch} y={(3 - y) * pitch} width={dot} height={dot} rx={dot / 3} className={y >= n ? 'fill-foreground/[0.09]' : x >= weeks.length - 3 ? 'fill-foreground/85' : 'fill-foreground/35'} />)
            )}
        </svg>
    )
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <kbd dir="ltr" className={cn('inline-grid h-5 min-w-5 place-items-center rounded-[5px] bg-foreground/[0.06] px-1 font-sans text-[11px] leading-none font-medium text-muted-foreground', className)}>
            {children}
        </kbd>
    )
}

/* --------------------------------- Motion --------------------------------- */

/** Flip the theme without every transition on the page firing at once. */
export function setTheme(dark: boolean) {
    const style = document.createElement('style')
    style.textContent = '*,*::before,*::after{transition:none!important}'
    document.head.appendChild(style)
    document.documentElement.classList.toggle('dark', dark)
    void document.body.offsetHeight
    requestAnimationFrame(() => style.remove())
}

/**
 * One pill paints the current item and glides to the next. The track carries `data-glide` once it is placed; until then
 * (and on the server) the item paints its own fill.
 */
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
