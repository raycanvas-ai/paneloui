'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type SVGProps } from 'react'
import { ChevronDown, Clock, Menu, PanelLeftOpen, PanelRight, Search, Share, UserPlus } from '@keyline-icons/react'
import { Activity as ActivityIcon, Archive, Bookmark, CalendarDays, GridCircles, PenLine, UserCheck } from '@keyline-icons/react/fill'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/panelo/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/panelo/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/panelo/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/panelo/ui/tooltip'
import { useMedia } from '@/components/panelo/hooks/use-media'
import { cn } from '@/components/panelo/lib/utils'

import { CopyButton, useToasts, type Work, WorkContext } from './app'
import { activity, BRAND, focusRing, type Item, people, relationOf, seedItems, type StatusId, viewers } from './data'
import { InviteDialog, NewIssueDialog } from './dialogs'
import { ActivityFeed, Summary } from './overview'
import { FaceStack, iconButton, outline, primary, ThemeToggle } from './parts'
import { ProfilePanel } from './profile'
import { SearchDialog } from './search'
import { IconRail, ProjectsPanel } from './sidebar'
import { WorkList } from './work-list'

/* -------------------------------------------------------------------------- */
/*  My week (dashboard-pages/sixteen): one person's week at Fieldnote.         */
/*  Icon rail and workspace sidebar, an Overview of sprint hours, delivery     */
/*  and the latest activity, your issues by relation, a teammate's card, ⌘K    */
/*  search, new-issue and invite dialogs, and a toast for every action.        */
/*  Below 1280px the card moves to a sheet; below 1024px so does the sidebar.  */
/* -------------------------------------------------------------------------- */

export { ActivityFeed, Summary } from './overview'
export { ProfilePanel } from './profile'
export { IconRail, ProjectsPanel } from './sidebar'
export { WorkList } from './work-list'
export { SearchDialog } from './search'
export { InviteDialog, NewIssueDialog } from './dialogs'
export * from './data'

type Tab = 'summary' | 'assigned' | 'created' | 'subscribed' | 'activity'
const TABS: { id: Tab; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
    { id: 'summary', label: 'Overview', icon: GridCircles },
    { id: 'assigned', label: 'On me', icon: UserCheck },
    { id: 'created', label: 'Opened by me', icon: PenLine },
    { id: 'subscribed', label: 'Watching', icon: Bookmark },
    { id: 'activity', label: 'Activity', icon: ActivityIcon },
]

/**
 * The page's colour theme. One accent (cobalt, from the theme's blue tone) carries brand, progress and "at goal";
 * the neutrals lean 1.5–4% toward it so greys and accent read as one palette in light and dark. Change
 * `--wk-accent` to re-theme the page: `var(--tone-violet-solid)`, `var(--tone-green-solid)` or your own brand.
 * `--card` and `--background` are re-declared one level down (on the sheet), so the tint reaches every part.
 */
const palette = { '--wk-accent': 'var(--tone-blue-solid)', '--wk-paper': 'var(--card)', '--wk-ground': 'var(--background)' } as CSSProperties
const tinted = {
    '--card': 'color-mix(in oklab, var(--wk-paper) 98.5%, var(--wk-accent))',
    '--background': 'color-mix(in oklab, var(--wk-ground) 96%, var(--wk-accent))',
} as CSSProperties

/** Underline tabs: the stock trigger's pill and shadow stripped back to text and an icon; the rule is one shared bar that glides. */
const tabClass =
    'relative h-full flex-none cursor-pointer gap-2 rounded-none border-0 px-0 text-[13.5px] font-medium text-muted-foreground shadow-none transition-colors duration-150 hover:text-foreground focus-visible:ring-0 focus-visible:outline-none focus-visible:[&>span]:rounded-sm focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-ring data-selected:bg-transparent data-selected:text-foreground data-selected:shadow-none dark:text-muted-foreground dark:data-selected:border-transparent dark:data-selected:bg-transparent [&_svg]:size-4 [&_svg]:opacity-70 [&_svg]:transition-opacity data-selected:[&_svg]:opacity-100'

/** On-screen movement (the sidebar folding away) uses the slower in-out curve; everything else eases out. */
const slide = 'duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none'

/** The dialogs' own backdrops, emptied (and without a fade of their own, so a dialog has finished closing when its panel has): the page draws one shared dim behind them instead. */
const clear = 'bg-transparent transition-none supports-backdrop-filter:backdrop-blur-none'

const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

export default function MyWeekPage({ credit = true }: { credit?: boolean }) {
    const [items, setItems] = useState<Item[]>(seedItems)
    const [unread, setUnread] = useState(() => activity.filter((a) => a.unread).map((a) => a.id))
    const [tab, setTab] = useState<Tab>('summary')
    const [status, setStatus] = useState<StatusId | null>(null)
    const [flash, setFlash] = useState<string | null>(null)
    const [panelOpen, setPanelOpen] = useState(true)
    const [nav, setNav] = useState(false)
    const [card, setCard] = useState(false)
    /** Search is open, or leaving to hand off to a form (the dim stays up through the swap), or shut. */
    const [searching, setSearching] = useState<'open' | 'handing-off' | null>(null)
    const [creating, setCreating] = useState<{ title: string } | null>(null)
    const [inviting, setInviting] = useState(false)
    const showRef = useRef<HTMLButtonElement>(null)
    const hideRef = useRef<HTMLButtonElement>(null)
    const desktop = useMedia('(min-width: 1024px)')
    const wide = useMedia('(min-width: 1280px)')
    const { toast, element: toaster } = useToasts()

    /** Take you to an issue: its tab, no filter, the row flashed. */
    const openIssue = useCallback(
        (id: string) => {
            const item = items.find((i) => i.id === id)
            if (!item) return toast({ message: `${id} is in a project you don't follow yet.` })
            setNav(false)
            setCard(false)
            setStatus(null)
            setTab(relationOf(item))
            setFlash(id)
        },
        [items, toast]
    )

    const handOff = useCallback(
        (id: string, to: string) => {
            const before = items.find((i) => i.id === id)
            if (!before) return
            // You keep watching what you hand off, so it moves from On me to Watching.
            setItems((list) => list.map((i) => (i.id === id ? { ...i, assignee: to, mine: [...i.mine.filter((m) => m !== 'assigned'), ...(i.mine.includes('subscribed') ? [] : ['subscribed' as const])] } : i)))
            toast({ message: `${id} handed to ${people[to].short}`, action: { label: 'Undo', run: () => setItems((list) => list.map((i) => (i.id === id ? before : i))) } })
        },
        [items, toast]
    )

    const work = useMemo<Work>(
        () => ({
            items,
            flash,
            openIssue,
            newIssue: (title = '') => (setSearching(null), setCreating({ title })),
            invite: () => (setSearching(null), setInviting(true)),
            search: () => setSearching('open'),
            toast,
            handOff,
            unread,
            markRead: (id) => setUnread((list) => list.filter((x) => x !== id)),
        }),
        [items, flash, openIssue, toast, handOff, unread]
    )

    // The flash tint fades on its own after a beat.
    useEffect(() => {
        if (!flash) return
        const timer = window.setTimeout(() => setFlash(null), 1600)
        return () => window.clearTimeout(timer)
    }, [flash])

    // ⌘K / Ctrl+K opens search from anywhere; C starts a new issue when you aren't typing or in a dialog.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                // A form is modal: search opening over it would stack a second dialog (and a second dim) on top.
                if (!creating && !inviting) setSearching((s) => (s === 'open' ? null : 'open'))
                return
            }
            if (event.key.toLowerCase() !== 'c' || event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return
            if (searching || creating || inviting) return
            event.preventDefault()
            setCreating({ title: '' })
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [searching, creating, inviting])

    // Close a sheet when the layout grows past the point where its content sits in the page again.
    useEffect(() => {
        if (desktop) setNav(false)
        if (wide) setCard(false)
    }, [desktop, wide])

    const hidePanel = () => {
        setPanelOpen(false)
        // The button that hid it is about to go inert; hand focus to the one that brings it back.
        requestAnimationFrame(() => showRef.current?.focus())
    }
    const showPanel = () => {
        setPanelOpen(true)
        requestAnimationFrame(() => hideRef.current?.focus())
    }

    const createIssue = ({ title, status: next, project }: { title: string; status: StatusId; project: Item['project'] }) => {
        const n = Math.max(...items.map((i) => Number(i.id.slice(3)))) + 1
        const id = `FN-${n}`
        setItems((list) => [{ id, title, status: next, project, due: 'No date', assignee: 'me', mine: ['assigned', 'created'], progress: 0 }, ...list])
        setStatus(null)
        setTab('assigned')
        setFlash(id)
        toast({ message: `${id} created in ${project}`, action: { label: 'Undo', run: () => setItems((list) => list.filter((i) => i.id !== id)) } })
    }

    return (
        <WorkContext.Provider value={work}>
            <div className="h-svh" style={palette}>
                <div className="flex h-full overflow-hidden bg-background font-sans text-foreground antialiased" style={tinted}>
                    <div className="hidden lg:block">
                        <IconRail />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-card lg:my-1.5 lg:me-1.5 lg:rounded-xl lg:ring-1 lg:ring-border/70">
                        {/* Top bar: where you are, search, and the page's actions. */}
                        <header className="flex h-[58px] shrink-0 items-center gap-3 border-b border-border/70 pe-3 sm:pe-3.5">
                            <div className="flex shrink-0 items-center gap-2 ps-3 lg:w-[214px] lg:ps-3.5">
                                <button type="button" aria-label="Open navigation" aria-haspopup="dialog" onClick={() => setNav(true)} className={cn(iconButton, 'lg:hidden')}>
                                    <Menu aria-hidden />
                                </button>
                                {/* Fades in where the sidebar folded away, and takes focus from the button that hid it. */}
                                <button
                                    ref={showRef}
                                    type="button"
                                    aria-label="Show sidebar"
                                    tabIndex={panelOpen ? -1 : 0}
                                    aria-hidden={panelOpen}
                                    onClick={showPanel}
                                    className={cn(iconButton, 'max-lg:hidden transition-[opacity,scale,width,margin]', slide, panelOpen ? 'pointer-events-none -me-2 w-0 scale-75 opacity-0' : 'opacity-100')}>
                                    <PanelLeftOpen aria-hidden />
                                </button>
                                <nav aria-label="Breadcrumb" className="text-[14px] whitespace-nowrap">
                                    <ol className="flex items-center gap-1.5">
                                        <li className="text-muted-foreground max-sm:hidden">
                                            <a href="#home" className={cn('rounded transition-colors hover:text-foreground', focusRing)}>
                                                {BRAND}
                                            </a>
                                        </li>
                                        <li aria-hidden className="text-muted-foreground/60 max-sm:hidden">
                                            /
                                        </li>
                                        <li aria-current="page" className="font-medium">
                                            My week
                                        </li>
                                    </ol>
                                </nav>
                            </div>

                            <div className="flex min-w-0 flex-1 justify-center">
                                {/* Looks like a field, opens the search dialog: one place to search, wherever you start. */}
                                <button
                                    type="button"
                                    onClick={() => setSearching('open')}
                                    aria-haspopup="dialog"
                                    aria-keyshortcuts="Meta+K Control+K"
                                    className={cn('group flex h-9 w-full max-w-[390px] cursor-pointer items-center gap-2.5 rounded-[10px] bg-foreground/[0.05] ps-3 pe-1.5 text-start ring-1 ring-border/50 transition-[background-color,box-shadow] duration-150 hover:bg-foreground/[0.07] hover:ring-border', focusRing)}>
                                    <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                                    <span className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground">Search issues, people, pages</span>
                                    <kbd className="hidden h-6 items-center rounded-md bg-card px-1.5 font-sans text-[11px] font-medium text-muted-foreground shadow-xs ring-1 ring-border/70 sm:flex">⌘K</kbd>
                                </button>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <ThemeToggle />
                                <DropdownMenu>
                                    <DropdownMenuTrigger className={cn(outline, 'aria-expanded:bg-foreground/[0.05] max-md:w-8 max-md:px-0 max-sm:hidden')} aria-label="Export">
                                        <Archive aria-hidden />
                                        <span className="max-md:hidden">Export</span>
                                        <ChevronDown aria-hidden className="max-md:hidden !size-3.5" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-52">
                                        <DropdownMenuLabel className="text-[12px] text-muted-foreground">Export my week</DropdownMenuLabel>
                                        {[
                                            ['CSV', 'my-week.csv', 'for spreadsheets'],
                                            ['Markdown', 'my-week.md', 'for notes and docs'],
                                            ['PDF', 'my-week.pdf', 'to share or print'],
                                        ].map(([format, file, hint]) => (
                                            <DropdownMenuItem key={format} onClick={() => toast({ message: `${file} is downloading` })} className="justify-between">
                                                {format}
                                                <span className="text-[12px] text-muted-foreground">{hint}</span>
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <CopyButton text="https://fieldnote.app/me/week" label="Share" className="max-md:hidden">
                                    <Share aria-hidden />
                                </CopyButton>
                                <button type="button" onClick={() => setInviting(true)} aria-haspopup="dialog" className={cn(primary, 'max-sm:w-8 max-sm:px-0')} aria-label="Invite">
                                    <UserPlus aria-hidden />
                                    <span className="max-sm:hidden">Invite</span>
                                </button>
                            </div>
                        </header>

                        <div className="flex min-h-0 flex-1">
                            {/* The sidebar folds to zero width rather than unmounting, so the page slides over to fill it. */}
                            <aside inert={!panelOpen} aria-hidden={!panelOpen} className={cn('hidden shrink-0 overflow-hidden border-e transition-[width,border-color] lg:block', slide, panelOpen ? 'w-[214px] border-border/70' : 'w-0 border-transparent')}>
                                <ProjectsPanel onHide={hidePanel} hideRef={hideRef} credit={credit} />
                            </aside>

                            <main className="min-w-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
                                <div className="flex h-11 items-center justify-between gap-3 border-b border-border/70 px-4 sm:px-[22px]">
                                    <h1 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                                        <CalendarDays className="size-[17px] text-muted-foreground" aria-hidden />
                                        My week
                                        <span className="text-[13px] font-normal tracking-normal text-muted-foreground max-sm:hidden">· Tue 10 Nov</span>
                                    </h1>
                                    <div className="flex items-center gap-3">
                                        <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground max-md:hidden">
                                            <Clock className="size-3.5" aria-hidden />
                                            Synced just now
                                        </p>
                                        <Tooltip>
                                            <TooltipTrigger className={cn('rounded-full max-sm:hidden', focusRing)} aria-label={`Also here: ${viewers.map((v) => v.short).join(', ')}`}>
                                                <FaceStack list={viewers} />
                                            </TooltipTrigger>
                                            <TooltipContent className="px-2 py-1 text-[12px]">Also here: {viewers.map((v) => v.short).join(', ')}</TooltipContent>
                                        </Tooltip>
                                        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-foreground/[0.05] px-2.5 text-[12.5px] font-medium ring-1 ring-border/50">
                                            <span aria-hidden className="relative flex size-2">
                                                <span className="absolute inset-0 animate-ping rounded-full bg-destructive opacity-60 [animation-duration:2s] motion-reduce:hidden" />
                                                <span className="relative size-2 rounded-full bg-destructive" />
                                            </span>
                                            Live
                                        </span>
                                        <button type="button" aria-label="Show Elias's card" aria-haspopup="dialog" onClick={() => setCard(true)} className={cn(iconButton, 'xl:hidden')}>
                                            <PanelRight aria-hidden />
                                        </button>
                                    </div>
                                </div>

                                <Tabs value={tab} onValueChange={(v) => (setTab(v as Tab), setStatus(null))} className="gap-0">
                                    <TabBar tab={tab} />

                                    {/* Panels switch instantly. A panel with an exit transition stays mounted until it ends, so a fade here
                                        would stack the old panel over the new one and the page would jump; the gliding underline is the
                                        motion cue for a tab change. */}
                                    <div className="px-4 pt-4 pb-10 sm:px-[22px]">
                                        <TabsContent value="summary">
                                            <Summary onViewAll={() => setTab('activity')} />
                                        </TabsContent>
                                        <TabsContent value="assigned">
                                            <WorkList mine="assigned" title="On me" empty="Nothing on you right now" status={status} onStatus={setStatus} />
                                        </TabsContent>
                                        <TabsContent value="created">
                                            <WorkList mine="created" title="Opened by me" empty="You haven't opened any issues" status={status} onStatus={setStatus} />
                                        </TabsContent>
                                        <TabsContent value="subscribed">
                                            <WorkList mine="subscribed" title="Watching" empty="You aren't watching anything" status={status} onStatus={setStatus} />
                                        </TabsContent>
                                        <TabsContent value="activity">
                                            <ActivityFeed title="Activity" titleId="wk-all-activity" list={activity} grouped />
                                        </TabsContent>
                                    </div>
                                </Tabs>
                            </main>

                            <aside aria-label="Elias Brandt" className="hidden w-[340px] shrink-0 overflow-y-auto border-s border-border/70 [scrollbar-width:none] xl:block">
                                <ProfilePanel />
                            </aside>
                        </div>
                    </div>

                    <Sheet side="left" open={nav} onOpenChange={setNav}>
                        <SheetContent className="w-[280px] max-w-[85vw] bg-card">
                            <SheetTitle className="sr-only">Navigation</SheetTitle>
                            <ProjectsPanel onHide={() => setNav(false)} hideLabel="Close navigation" className="w-full" credit={credit} />
                        </SheetContent>
                    </Sheet>
                    <Sheet side="right" open={card} onOpenChange={setCard}>
                        <SheetContent className="w-[340px] max-w-[90vw] overflow-y-auto bg-card">
                            <SheetTitle className="sr-only">Elias Brandt</SheetTitle>
                            <ProfilePanel />
                        </SheetContent>
                    </Sheet>

                    {/* One dim for the three dialogs. When search hands off to a form, search fades out, then the form fades
                        in, and the dim holds steady through both; with a backdrop each, the page would flash through. */}
                    <div aria-hidden className={cn('pointer-events-none fixed inset-0 z-50 bg-black/25 transition-opacity duration-200 ease-out motion-reduce:transition-none dark:bg-black/55', searching || creating || inviting ? 'opacity-100' : 'opacity-0')} />
                    <SearchDialog open={searching === 'open'} onOpenChange={(open) => setSearching(open ? 'open' : null)} onHandOff={() => setSearching('handing-off')} overlayClassName={clear} places={TABS.map((t) => ({ id: t.id, label: t.label }))} onPlace={(id) => (setStatus(null), setTab(id as Tab))} />
                    <NewIssueDialog open={!!creating} onOpenChange={(open) => !open && setCreating(null)} overlayClassName={clear} initialTitle={creating?.title} onCreate={createIssue} />
                    <InviteDialog open={inviting} onOpenChange={setInviting} overlayClassName={clear} onInvite={(email, role) => toast({ message: `Invite sent to ${email} as ${role}` })} />
                    {toaster}
                </div>
            </div>
        </WorkContext.Provider>
    )
}

/**
 * The tab list with one underline that glides to the selected tab. It measures the selected tab's label against
 * the list (both sized by text, never by the bar), so measuring can't loop; the first measure lands without a slide.
 */
function TabBar({ tab }: { tab: Tab }) {
    const list = useRef<HTMLDivElement>(null)
    const [bar, setBar] = useState<{ x: number; w: number; ready: boolean } | null>(null)

    useLayoutEffect(() => {
        const el = list.current
        if (!el) return
        const measure = () => {
            const label = el.querySelector<HTMLElement>(`[data-tab="${tab}"] > span`)
            if (!label) return
            const a = el.getBoundingClientRect()
            const b = label.getBoundingClientRect()
            setBar((prev) => ({ x: b.left - a.left + el.scrollLeft, w: b.width, ready: !!prev }))
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        el.querySelectorAll('[data-tab]').forEach((t) => observer.observe(t))
        return () => observer.disconnect()
    }, [tab])

    return (
        <TabsList ref={list} className="relative h-[46px] w-full justify-start gap-7 overflow-x-auto rounded-none border-b border-border/70 bg-transparent p-0 px-4 [scrollbar-width:none] sm:px-[22px]">
            {TABS.map(({ id, label, icon: Glyph }) => (
                <TabsTrigger key={id} value={id} data-tab={id} className={tabClass}>
                    <span className="flex items-center gap-2">
                        <Glyph aria-hidden />
                        {label}
                    </span>
                </TabsTrigger>
            ))}
            {bar ? (
                <span
                    aria-hidden
                    className={cn('pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-foreground', bar.ready && 'transition-[translate,width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none')}
                    style={{ width: bar.w, translate: `${bar.x}px 0` }}
                />
            ) : null}
        </TabsList>
    )
}
