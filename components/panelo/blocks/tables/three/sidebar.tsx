'use client'

import { ArrowLeft, Bell, Box, ChartPie, GitBranch, Globe, GridCircles, History, Palette, Puzzle, Receipt, ShoppingBag, Store, Tag, Users, WandSparkles, Workflow, X } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { iconButton, type Icon, insetFocus } from './parts'

/* -------------------------------------------------------------------------- */
/*  The store's settings sidebar, on the page ground: a way back to the app,   */
/*  then every area in labelled sections split by hairlines. The page you're  */
/*  on is the one white, raised row. A 228px column from 1024px (it folds away), a    */
/*  drawer below that.                                                         */
/* -------------------------------------------------------------------------- */

type Link = { label: string; icon: Icon; current?: boolean }

const SECTIONS: { title: string; links: Link[] }[] = [
    {
        title: 'Sales channels',
        links: [
            { label: 'Online store', icon: Store },
            { label: 'Point of sale', icon: ShoppingBag },
            { label: 'Social and integrations', icon: GitBranch },
        ],
    },
    {
        title: 'Customers',
        links: [
            { label: 'Customers', icon: Users },
            { label: 'Segments', icon: ChartPie },
        ],
    },
    {
        title: 'Content',
        links: [
            { label: 'Domains', icon: Globe },
            { label: 'Brand', icon: Palette },
            { label: 'Notifications', icon: Bell },
        ],
    },
    {
        title: 'Operations',
        links: [
            { label: 'Products', icon: Tag },
            { label: 'Inventory', icon: Box },
            { label: 'Orders', icon: Receipt },
        ],
    },
    {
        title: 'Automations',
        links: [
            { label: 'Automations', icon: Workflow },
            { label: 'AI tools', icon: WandSparkles },
        ],
    },
    {
        title: 'Apps',
        links: [
            { label: 'Apps', icon: GridCircles },
            { label: 'Integrations', icon: Puzzle },
        ],
    },
    { title: 'System', links: [{ label: 'Audit log', icon: History, current: true }] },
]

const hash = (...parts: string[]) => `#${parts.join('/').toLowerCase().replace(/[^\w/]+/g, '-')}`

const row = cn(
    'flex h-8 w-full items-center gap-2 rounded-lg px-2 text-[14px] text-muted-foreground transition-[background-color,color] duration-150 ease-out hover:bg-foreground/[0.04] hover:text-foreground [&>svg]:size-4 [&>svg]:shrink-0',
    'aria-[current=page]:bg-card aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.03)] dark:aria-[current=page]:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]',
    insetFocus
)

type Props = {
    /** The phone drawer: a close button beside Back to app. */
    onClose?: () => void
    /** The "Built with Panelo" link at the foot (default on). */
    credit?: boolean
    className?: string
}

export function Sidebar({ onClose, credit = true, className }: Props) {
    return (
        <nav aria-label="Store settings" className={cn('flex h-full min-h-0 w-[228px] flex-col overflow-y-auto overscroll-contain px-2 pt-1 pb-2 select-none [scrollbar-width:none]', className)}>
            <div className="flex items-center gap-1">
                <a href={hash('app')} className={row}>
                    <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
                    Back to app
                </a>
                {onClose ? (
                    <button type="button" aria-label="Close navigation" onClick={onClose} className={iconButton}>
                        <X aria-hidden />
                    </button>
                ) : null}
            </div>
            {SECTIONS.map((s) => (
                <section key={s.title} aria-label={s.title} className="mt-1.75 border-t border-border/70 pt-2 first-of-type:mt-3">
                    <p aria-hidden className="mb-1.5 px-2 text-[12px] leading-4 text-muted-foreground">
                        {s.title}
                    </p>
                    <ul className="flex flex-col gap-0.5">
                        {s.links.map((l) => (
                            <li key={l.label}>
                                <a href={hash(s.title, l.label)} aria-current={l.current ? 'page' : undefined} className={row}>
                                    <l.icon aria-hidden />
                                    <span className="truncate">{l.label}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
            {/* MIT credit: pass credit={false} to remove. */}
            {credit ? (
                <a href='https://www.paneloui.com/?ref=built-with' target='_blank' rel='noopener' className='mt-auto block w-fit rounded px-2 py-1 text-[11px] leading-4 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'>
                    Built with Panelo
                </a>
            ) : null}
        </nav>
    )
}
