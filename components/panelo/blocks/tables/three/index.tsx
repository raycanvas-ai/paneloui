'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, History, PanelLeft, Plus, Search, X } from '@keyline-icons/react'
import { Menu, MenuContent, MenuGroup, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'

import { Sheet, SheetContent, SheetTitle } from '@/components/panelo/ui/sheet'
import { useMedia } from '@/components/panelo/hooks/use-media'
import { cn } from '@/components/panelo/lib/utils'

import { AuditLog, type Rec } from './audit-log'
import { ACTIVITIES, kindOf, recordKey, subjectOf } from './data'
import { focusRing, iconButton, insetFocus, KIND_ICON, menuItem, menuLabel, palette, popup, press } from './parts'
import { Sidebar } from './sidebar'

/* -------------------------------------------------------------------------- */
/*  Audit log (tables/three): a store's history of changes in its app shell.   */
/*  The top bar holds the sidebar toggle, a search jump, back and forward,     */
/*  and tabs: the log, plus a tab per record you open from it, each showing    */
/*  that record's own history. The sidebar folds away from 1024px and is a     */
/*  drawer below that.                                                         */
/* -------------------------------------------------------------------------- */

const LOG = 'log'
const label = (r: Rec) => (r.kind === 'order' ? subjectOf(r) : r.name)

/** Records changed most recently, once each, for the new-tab menu. */
const RECENT: Rec[] = [...new Map(ACTIVITIES.map((a) => [recordKey(a), { kind: a.kind, name: a.name }])).values()].slice(0, 8)

/** Tabs open when the page loads, as in a session picked up where it was left. */
const START: Rec[] = [
    { kind: 'order', name: '#1213' },
    { kind: 'order', name: '#1382' },
    { kind: 'product', name: 'Summer T-Shirt' },
]

/** Visited tabs, oldest first, and where we are in them. Closing a tab drops it, and any repeat that leaves. */
type Trail = { list: string[]; at: number }
function drop(t: Trail, key: string): Trail {
    const list: string[] = []
    let at = 0
    t.list.forEach((k, i) => {
        if (k !== key && list[list.length - 1] !== k) list.push(k)
        if (i <= t.at) at = Math.max(0, list.length - 1)
    })
    return { list: list.length ? list : [LOG], at }
}

export default function AuditLogPage({ credit = true }: { credit?: boolean }) {
    const [open, setOpen] = useState<Rec[]>(START)
    const [trail, setTrail] = useState<Trail>({ list: [LOG], at: 0 })
    const [rail, setRail] = useState(true)
    const [nav, setNav] = useState(false)
    const desktop = useMedia('(min-width: 1024px)')
    const searches = useRef(new Map<string, HTMLInputElement | null>())
    const active = trail.list[trail.at]

    useEffect(() => {
        if (desktop) setNav(false)
    }, [desktop])

    // "/" jumps to the open tab's search, unless you're already typing somewhere.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable="true"]')) return
            const input = searches.current.get(active)
            if (!input) return
            e.preventDefault()
            input.focus()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [active])

    const visit = (key: string) => setTrail((t) => (t.list[t.at] === key ? t : { list: [...t.list.slice(0, t.at + 1), key], at: t.at + 1 }))
    const openRecord = (r: Rec) => {
        const key = recordKey(r)
        setOpen((o) => (o.some((x) => recordKey(x) === key) ? o : [...o, { kind: r.kind, name: r.name }]))
        visit(key)
    }
    const close = (key: string) => {
        const keys = [LOG, ...open.map(recordKey)]
        const i = keys.indexOf(key)
        setOpen((o) => o.filter((x) => recordKey(x) !== key))
        // Closing the tab you're on moves to its neighbour, as a browser does.
        setTrail((t) => {
            const next = drop(t, key)
            const to = keys[i + 1] ?? keys[i - 1]
            return key !== t.list[t.at] || next.list[next.at] === to ? next : { list: [...next.list.slice(0, next.at + 1), to], at: next.at + 1 }
        })
    }
    const toggle = () => (desktop ? setRail((v) => !v) : setNav(true))

    return (
        <Tabs value={active} onValueChange={(v) => v && visit(v)} className={cn('flex h-svh flex-col overflow-hidden bg-[color-mix(in_oklab,var(--foreground)_4.5%,var(--background))] font-sans text-foreground antialiased [&:dir(rtl)]:[--dir:-1]', palette)}>
            <header className="flex h-12 shrink-0 items-center select-none">
                {/* The brand sits in the corner above the sidebar; the zone keeps the sidebar's width, so the tabs line up with the panel whether it's folded or not. */}
                <div className="flex shrink-0 items-center gap-1 ps-2 pe-0.5 lg:w-[228px]">
                    <a href="#store" aria-label="Loom home" className={cn('me-1 flex h-8 shrink-0 items-center gap-2 rounded-lg ps-1 pe-1.5 text-[14px] font-semibold tracking-[-0.01em] lg:me-auto', focusRing, press)}>
                        <span aria-hidden className="grid size-[22px] place-items-center rounded-md bg-foreground text-background">
                            <LoomMark className="size-3.5" />
                        </span>
                        <span aria-hidden className="max-sm:hidden">Loom</span>
                    </a>
                    <button type="button" aria-label={desktop ? (rail ? 'Hide sidebar' : 'Show sidebar') : 'Open navigation'} aria-haspopup={desktop ? undefined : 'dialog'} aria-expanded={desktop ? rail : undefined} onClick={toggle} className={iconButton}>
                        <PanelLeft aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    <button type="button" aria-label="Search activities" onClick={() => searches.current.get(active)?.focus()} className={cn(iconButton, 'me-1')}>
                        <Search aria-hidden />
                    </button>
                    <button type="button" aria-label="Back" disabled={trail.at === 0} onClick={() => setTrail((t) => ({ ...t, at: t.at - 1 }))} className={cn(iconButton, 'max-sm:hidden')}>
                        <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    <button type="button" aria-label="Forward" disabled={trail.at >= trail.list.length - 1} onClick={() => setTrail((t) => ({ ...t, at: t.at + 1 }))} className={cn(iconButton, 'max-sm:hidden')}>
                        <ArrowRight aria-hidden className="rtl:-scale-x-100" />
                    </button>
                </div>

                <div className="flex min-w-0 flex-1 items-center gap-1 pe-2 lg:ps-1.5">
                    <TabsList aria-label="Open pages" className="flex min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none]">
                        <TabItem value={LOG} label="Audit log" icon={<History aria-hidden />} />
                        {open.map((r) => {
                            const Glyph = KIND_ICON[r.kind]
                            return <TabItem key={recordKey(r)} value={recordKey(r)} label={label(r)} icon={<Glyph aria-hidden />} onClose={() => close(recordKey(r))} />
                        })}
                    </TabsList>
                    <Menu>
                        <MenuTrigger aria-label="Open a record in a new tab" className={cn(iconButton, 'data-open:bg-foreground/[0.06] [&_svg]:size-4')}>
                            <Plus aria-hidden />
                        </MenuTrigger>
                        <MenuContent align="start" sideOffset={6} className={cn(popup, 'w-64')}>
                            <MenuGroup aria-label="Recently changed">
                                <p aria-hidden className={menuLabel}>
                                    Recently changed
                                </p>
                                {RECENT.map((r) => {
                                    const Glyph = KIND_ICON[r.kind]
                                    const isOpen = open.some((x) => recordKey(x) === recordKey(r))
                                    return (
                                        <MenuItem key={recordKey(r)} onSelect={() => openRecord(r)} className={menuItem}>
                                            <Glyph aria-hidden />
                                            <span className="min-w-0 flex-1 truncate">{label(r)}</span>
                                            <span className="text-[12px] text-muted-foreground">{isOpen ? 'Open' : kindOf(r.kind).label}</span>
                                        </MenuItem>
                                    )
                                })}
                            </MenuGroup>
                        </MenuContent>
                    </Menu>
                </div>
            </header>

            <div className="flex min-h-0 flex-1">
                {/* The column folds to zero width rather than unmounting, so the panel slides over to fill it. */}
                <div inert={!rail} className={cn('hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none lg:flex', rail ? 'w-[228px]' : 'w-0')}>
                    <Sidebar credit={credit} className="shrink-0" />
                </div>

                <main className={cn('mx-2 mb-3 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border/80 transition-[margin] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none', rail && 'lg:ms-0')}>
                    {/* Each tab keeps its filters and page while you're on another; panels switch instantly. */}
                    <TabsPanel value={LOG} keepMounted className="flex min-h-0 flex-1 flex-col outline-none">
                        <AuditLog onOpen={openRecord} searchRef={(el) => void searches.current.set(LOG, el)} />
                    </TabsPanel>
                    {open.map((r) => (
                        <TabsPanel key={recordKey(r)} value={recordKey(r)} keepMounted className="flex min-h-0 flex-1 flex-col outline-none">
                            <AuditLog record={r} searchRef={(el) => void searches.current.set(recordKey(r), el)} />
                        </TabsPanel>
                    ))}
                </main>
            </div>

            <Sheet side="left" open={nav} onOpenChange={setNav}>
                <SheetContent overlayClassName="supports-backdrop-filter:backdrop-blur-none" className="w-[260px] max-w-[85vw] bg-[color-mix(in_oklab,var(--foreground)_4.5%,var(--background))] pt-2">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <Sidebar onClose={() => setNav(false)} credit={credit} className="w-full" />
                </SheetContent>
            </Sheet>
        </Tabs>
    )
}

/** A page tab: 200px, white when it's the one you're on. A record's tab has a close button at its end. */
function TabItem({ value, label, icon, onClose }: { value: string; label: string; icon: ReactNode; onClose?: () => void }) {
    return (
        <div className="group/tab relative w-[200px] min-w-[132px] shrink">
            <TabsTab
                value={value}
                className={cn(
                    'flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg bg-foreground/[0.035] ps-3 text-[14px] text-muted-foreground transition-[background-color,color] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground data-selected:bg-card data-selected:font-medium data-selected:text-foreground data-selected:shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_-1px_oklch(0_0_0/0.06),0_2px_4px_0_oklch(0_0_0/0.03)] dark:data-selected:shadow-[0_0_0_1px_oklch(1_0_0/0.08)] [&_svg]:size-4 [&_svg]:shrink-0',
                    onClose ? 'pe-8' : 'pe-3',
                    insetFocus
                )}>
                {icon}
                <span className="truncate">{label}</span>
            </TabsTab>
            {onClose ? (
                <button
                    type="button"
                    aria-label={`Close ${label}`}
                    onClick={onClose}
                    className={cn(
                        'absolute end-1.5 top-1.5 grid size-5 cursor-pointer place-items-center rounded-md text-muted-foreground opacity-0 before:absolute before:-inset-1.5 transition-[opacity,background-color,color] duration-150 group-hover/tab:opacity-100 group-has-data-selected/tab:opacity-100 hover:bg-foreground/[0.07] hover:text-foreground focus-visible:opacity-100',
                        insetFocus
                    )}>
                    <X aria-hidden className="size-3.5" />
                </button>
            ) : null}
        </div>
    )
}

/** The demo store's mark: an L with a dot, drawn on the ink tile. */
function LoomMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
            <path d="M4.5 3v9.5H11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="11.5" cy="4.5" r="1.7" fill="currentColor" />
        </svg>
    )
}
