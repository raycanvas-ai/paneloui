'use client'

import type { ComponentType, SVGProps } from 'react'
import { BadgePercent, GridCircles, Palette, Receipt, ShieldCheck, ShoppingBag, User, Users } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { AUTHORS, type AuthorId, type Kind } from './data'

/* -------------------------------------------------------------------------- */
/*  The page kit: one class or part per job, so a control reads the same in    */
/*  the top bar, the filters and the pager. Raised controls take a shadow as   */
/*  their border (three transparent layers in light, one white ring in dark); */
/*  dividers stay hairlines.                                                   */
/* -------------------------------------------------------------------------- */

export type Icon = ComponentType<SVGProps<SVGSVGElement>>

/** The page's one accent: the theme's orange pulled toward red, and its ink, mixed toward the text to read at 4.5:1. */
export const palette =
    '[--al-accent:color-mix(in_oklab,var(--tone-orange-solid)_50%,var(--destructive))] [--al-ink:color-mix(in_oklab,var(--al-accent)_72%,var(--foreground))]'

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
/** Focus drawn inside, for rows in a scroller that would clip a ring outside. */
export const insetFocus = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'

export const raise = 'shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.03)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.09)]'
const raiseHover = 'hover:shadow-[0_0_0_1px_oklch(0_0_0/0.1),0_1px_2px_-1px_oklch(0_0_0/0.08),0_2px_4px_0_oklch(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_oklch(1_0_0/0.14)]'

/** Press feedback is always 0.96. */
export const press = 'active:not-disabled:scale-[0.96] motion-reduce:transition-none'

/** Outline button: white, shadow-as-border, 32px. The icon side gets 2px less padding so the pair sits optically centred. */
export const outline = cn(
    'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-card ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap text-foreground transition-[box-shadow,scale,background-color] duration-150 ease-out data-open:bg-foreground/[0.03] [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-foreground/70',
    raise,
    raiseHover,
    press,
    focusRing
)

/** Square icon button for the top bar. */
export const iconButton = cn(
    'grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/60 transition-[background-color,color,scale,opacity] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[18px]',
    press,
    focusRing
)

/** Popups grow from their trigger and leave faster than they came; a closed part stays invisible. */
export const popup =
    'z-50 max-h-(--available-height) origin-(--transform-origin) overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-closed:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.96] data-starting-style:opacity-0 motion-reduce:transition-none dark:ring-foreground/15'

export const menuItem =
    'flex h-8 cursor-default items-center gap-2.5 rounded-lg px-2 text-[13.5px] text-foreground/85 outline-none select-none data-highlighted:bg-foreground/[0.05] data-highlighted:text-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground'
export const menuLabel = 'px-2 pt-1.5 pb-1 text-[12px] leading-4 text-muted-foreground'
export const menuSeparator = '-mx-1 my-1 h-px bg-border/70'

/** The icon for each kind of record, in tabs, menus and rows. */
export const KIND_ICON: Record<Kind, Icon> = {
    order: Receipt,
    product: ShoppingBag,
    customer: Users,
    user: User,
    role: ShieldCheck,
    app: GridCircles,
    theme: Palette,
    discount: BadgePercent,
}

/** An author's face: a 16px circle with a hairline outline, so a pale photo keeps its edge. */
export function Face({ id, className }: { id: AuthorId; className?: string }) {
    return <img src={AUTHORS[id].avatar} alt="" width={16} height={16} className={cn('size-4 shrink-0 rounded-full bg-muted object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10', className)} />
}
