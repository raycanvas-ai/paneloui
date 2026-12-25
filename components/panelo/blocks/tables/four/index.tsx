'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Bookmark, Moon, PanelLeft, Plus, Search } from '@keyline-icons/react'
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover'

import { Sheet, SheetContent, SheetTitle } from '@/components/panelo/ui/sheet'
import { useMedia } from '@/components/panelo/hooks/use-media'
import { cn } from '@/components/panelo/lib/utils'

import { AppProvider, useDeals } from './app'
import { type Deal, DEALS, groupDeals, inTab, NO_FILTERS, passes, slug, sortDeals, type Tab, type TerritoryId, territoryOf, UPDATES, type View, VIEWS } from './data'
import { DealsPage, START, type ViewState } from './deals'
import { type Command, NewDealDialog, SearchDialog } from './dialogs'
import { focusRing, type Icon, iconButton, Kbd, palette, popup, press, primary, setTheme } from './parts'
import { CompaniesPage, ContactsPage, ForecastPage, InboxPage, TasksPage, Updates } from './pages'
import { DealRecord } from './record'
import { type PageId, PAGES, Sidebar } from './sidebar'

/* -------------------------------------------------------------------------- */
/*  Sales pipeline (tables/four): a sales team's deals in their app. The       */
/*  sidebar sits on the page ground beside one white panel: a top bar with     */
/*  ⌘K, then the page. A deal opens as a record over the panel's end edge,    */
/*  so the table and the strip stay in sight while you work through it. The    */
/*  sidebar folds away from 1024px and is a drawer below; the record is a      */
/*  sheet below 768px.                                                         */
/* -------------------------------------------------------------------------- */

const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input, textarea, select, [contenteditable=true], [role=menu], [role=dialog]')
const glyph = (Glyph: Icon) => (
    <span className="grid size-6 place-items-center text-muted-foreground">
        <Glyph aria-hidden className="size-4" />
    </span>
)
const same = (a: ViewState, v: View) => a.tab === v.tab && JSON.stringify(a.filters) === JSON.stringify(v.filters)

export default function SalesPipeline({ deals: initial = DEALS, credit = true }: { deals?: Deal[]; credit?: boolean }) {
    const store = useDeals(initial)
    const { deals: everyone, openId, openDeal, toast, dismiss, say, moveTo, assign, archive, finishStep, addStep, addNote, create } = store

    const [page, setPage] = useState<PageId>('deals')
    const [territory, setTerritory] = useState<TerritoryId>('all')
    const [view, setView] = useState<ViewState>(START)
    const [views, setViews] = useState(VIEWS)
    const [updates, setUpdates] = useState(UPDATES)
    const [naming, setNaming] = useState(false)
    const [dense, setDense] = useState(false)
    const [rail, setRail] = useState(true)
    const [nav, setNav] = useState(false)
    const [search, setSearch] = useState(false)
    /** The new-deal form: null when shut, else the name it starts with. `leaving` keeps the dim up while search hands over. */
    const [draft, setDraft] = useState<string | null>(null)
    const [leaving, setLeaving] = useState(false)
    const [bell, setBell] = useState(false)
    const desktop = useMedia('(min-width: 1024px)')
    const beside = useMedia('(min-width: 768px)')
    const returnTo = useRef<HTMLElement | null>(null)

    const deals = useMemo(() => (territory === 'all' ? everyone : everyone.filter((d) => d.territory === territory)), [everyone, territory])
    const app = useMemo(() => ({ deals, openId, openDeal, moveTo, assign, archive, finishStep, addStep, addNote, say }), [deals, openId, openDeal, moveTo, assign, archive, finishStep, addStep, addNote, say])
    const unread = updates.filter((u) => u.unread).length

    // The deals the record's arrows step through: what the table shows, or the page's own list.
    const order = useMemo(() => (page === 'deals' ? groupDeals(sortDeals(deals.filter((d) => passes(d, view.filters) && inTab(d, view.tab)), view.sort), view.group).flatMap((g) => g.deals) : page === 'tasks' ? deals.filter((d) => d.step).sort((a, b) => a.step!.due - b.step!.due) : sortDeals(deals, { key: 'company', desc: false })), [page, deals, view])
    const open = everyone.find((d) => d.id === openId) ?? null
    // Keep the last record drawn while the panel slides out.
    const last = useRef<Deal | null>(null)
    if (open) last.current = open
    const record = open ?? last.current

    const owner = view.filters.owner
    const saved = views.find((v) => same(view, v))
    const justOwner = owner && same(view, { id: '', label: '', tab: 'all', filters: { ...NO_FILTERS, owner } })
    const here = page !== 'deals' ? `page:${page}` : saved ? `view:${saved.id}` : justOwner ? `owner:${owner}` : 'page:deals'

    const leave = () => {
        setNav(false)
        setNaming(false)
    }
    const goTo = (id: PageId) => {
        // Pressing Deals from a view or a teammate goes back to all of them.
        if (id === 'deals' && page === 'deals') setView((v) => ({ ...v, tab: 'all', filters: NO_FILTERS }))
        setPage(id)
        leave()
    }
    const show = (tab: Tab, filters: ViewState['filters']) => {
        setView((v) => ({ ...v, tab, filters }))
        setPage('deals')
        leave()
    }
    const nameView = () => {
        if (desktop) setRail(true)
        else setNav(true)
        setNaming(true)
    }
    const addView = (label: string) => {
        const taken = views.find((v) => same(view, v))
        setNaming(false)
        if (taken) return say(`These filters are already saved as ${taken.label}`)
        const added: View = { id: `${slug(label)}-${Date.now().toString(36)}`, label, tab: view.tab, filters: view.filters }
        setViews((list) => [...list, added])
        say(`${label} saved`, () => setViews((list) => list.filter((v) => v.id !== added.id)))
    }
    const removeView = (v: View) => {
        const before = views
        setViews((list) => list.filter((x) => x.id !== v.id))
        say(`${v.label} removed`, () => setViews(before))
    }

    const step = (by: 1 | -1) => {
        const next = order[order.findIndex((d) => d.id === openId) + by]
        if (next) openDeal(next.id)
    }
    const closeRecord = () => {
        const row = openId ? document.querySelector<HTMLElement>(`[data-deal="${openId}"]`) : null
        openDeal(null)
        ;(row ?? returnTo.current)?.focus({ preventScroll: true })
    }

    // A record opened from the keyboard takes the focus; one opened with the mouse leaves it on the row.
    const wasOpen = useRef(false)
    useEffect(() => {
        if (openId && !wasOpen.current && beside) {
            returnTo.current = document.activeElement as HTMLElement | null
            if (returnTo.current?.matches('button:focus-visible')) document.querySelector<HTMLElement>('[data-record-title]')?.focus({ preventScroll: true })
        }
        wasOpen.current = !!openId
    }, [openId, beside])

    useEffect(() => {
        if (desktop) setNav(false)
    }, [desktop])
    useEffect(() => {
        if (!toast) return
        const id = setTimeout(dismiss, toast.undo ? 6000 : 2800)
        return () => clearTimeout(id)
    }, [toast, dismiss])

    // ⌘K searches, N starts a deal, Escape closes the record. None of them act over a form.
    const keys = useRef<(e: KeyboardEvent) => void>(null)
    useEffect(() => {
        keys.current = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                if (draft === null) setSearch((s) => !s)
            } else if (e.defaultPrevented || search || draft !== null || nav || bell || typing(e.target)) return
            else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault()
                setDraft('')
            } else if (e.key === 'Escape' && openId && beside) closeRecord()
        }
    })
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => keys.current?.(e)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    const startDraft = (name: string) => {
        setDraft(name)
        setLeaving(false)
    }
    const pages: Command[] = PAGES.map((p) => ({ id: `page-${p.id}`, label: p.label, lead: glyph(p.icon), run: () => goTo(p.id) }))
    const actions: Command[] = [
        { id: 'new-deal', label: 'New deal', meta: 'N', lead: glyph(Plus), form: true, run: () => startDraft('') },
        { id: 'save-view', label: 'Save this view', lead: glyph(Bookmark), run: nameView },
        { id: 'theme', label: 'Switch light and dark', lead: glyph(Moon), run: () => setTheme(!document.documentElement.classList.contains('dark')) },
    ]

    const sidebar = { everyone, deals, territory, onTerritory: setTerritory, here, onPage: goTo, onOwner: (id: NonNullable<typeof owner>) => show('all', { ...NO_FILTERS, owner: id }), unread, views, onView: (v: View) => show(v.tab, v.filters), onRemoveView: removeView, naming, onNaming: setNaming, onAddView: addView, dense, onDense: setDense, credit }
    const title = PAGES.find((p) => p.id === page)!.label
    const read = (id: string) => setUpdates((list) => list.map((u) => (u.id === id ? { ...u, unread: false } : u)))
    const readAll = () => setUpdates((list) => list.map((u) => ({ ...u, unread: false })))
    const place = record ? { at: order.findIndex((d) => d.id === record.id), of: order.length } : { at: -1, of: 0 }

    return (
        <AppProvider value={app}>
            <div className={cn('relative flex h-svh overflow-hidden bg-(--ground) font-sans text-foreground antialiased [&:dir(rtl)]:[--dir:-1]', palette)}>
                {/* The column folds to zero width rather than unmounting, so the panel slides over to fill it. */}
                <div inert={!rail} className={cn('hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none lg:flex', rail ? 'w-[240px]' : 'w-0')}>
                    <Sidebar {...sidebar} naming={naming && desktop} className="shrink-0" />
                </div>

                <main className={cn('relative flex min-w-0 flex-1 flex-col overflow-hidden bg-card transition-[margin] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none lg:my-2 lg:me-2 lg:rounded-2xl lg:ring-1 lg:ring-border/80', !rail && 'lg:ms-2')}>
                    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border/80 px-2 sm:ps-3 sm:pe-3">
                        <button type="button" aria-label={desktop ? (rail ? 'Hide sidebar' : 'Show sidebar') : 'Open navigation'} aria-haspopup={desktop ? undefined : 'dialog'} aria-expanded={desktop ? rail : undefined} onClick={() => (desktop ? setRail((r) => !r) : setNav(true))} className={iconButton}>
                            <PanelLeft aria-hidden className="rtl:-scale-x-100" />
                        </button>
                        <h1 className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.01em]">
                            {title}
                            {territory === 'all' ? null : <span className="font-normal text-muted-foreground"> · {territoryOf(territory).label}</span>}
                        </h1>
                        <button type="button" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K" onClick={() => setSearch(true)} className={cn('flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg text-[13px] text-muted-foreground transition-[background-color,color,scale] duration-150 hover:text-foreground max-md:w-8 max-md:justify-center max-md:hover:bg-foreground/[0.06] md:w-64 md:bg-foreground/[0.045] md:ps-2.5 md:pe-1.5 md:hover:bg-foreground/[0.07]', press, focusRing)}>
                            <Search aria-hidden className="size-4 max-md:size-[18px]" />
                            <span className="max-md:sr-only">Search or jump to…</span>
                            <Kbd className="ms-auto bg-card px-1.5 max-md:hidden">⌘K</Kbd>
                        </button>
                        <Popover open={bell} onOpenChange={setBell}>
                            <PopoverTrigger aria-label={unread ? `Updates, ${unread} unread` : 'Updates'} className={iconButton}>
                                <Bell aria-hidden />
                                {unread ? <span aria-hidden className="absolute end-[7px] top-[7px] size-2 rounded-full bg-(--late) ring-2 ring-card" /> : null}
                            </PopoverTrigger>
                            <PopoverContent align="end" sideOffset={6} aria-label="Updates" className={cn(popup, 'w-[360px] max-w-[calc(100vw-1rem)]')}>
                                <div className="flex h-9 items-center justify-between ps-2 pe-1">
                                    <p className="text-[13px] font-medium">Updates</p>
                                    <button type="button" disabled={!unread} onClick={readAll} className={cn('h-7 cursor-pointer rounded-md px-1.5 text-[12.5px] text-muted-foreground transition-colors duration-150 hover:text-foreground disabled:pointer-events-none disabled:opacity-0', focusRing)}>
                                        Mark all read
                                    </button>
                                </div>
                                <Updates inset updates={updates.slice(0, 5)} deals={everyone} onRead={(id) => (read(id), setBell(false))} />
                            </PopoverContent>
                        </Popover>
                        <button type="button" aria-label="New deal" aria-haspopup="dialog" aria-keyshortcuts="N" onClick={() => setDraft('')} className={cn(primary, 'max-sm:w-8 max-sm:px-0')}>
                            <Plus aria-hidden />
                            <span className="max-sm:hidden">New deal</span>
                        </button>
                    </header>

                    {page === 'deals' ? (
                        <DealsPage deals={deals} target={territoryOf(territory).target} view={view} onView={(patch) => setView((v) => ({ ...v, ...patch }))} onSaveView={nameView} dense={dense} />
                    ) : page === 'inbox' ? (
                        <InboxPage updates={updates} deals={everyone} onRead={read} onReadAll={readAll} />
                    ) : page === 'companies' ? (
                        <CompaniesPage deals={deals} />
                    ) : page === 'contacts' ? (
                        <ContactsPage deals={deals} />
                    ) : page === 'tasks' ? (
                        <TasksPage deals={deals} />
                    ) : (
                        <ForecastPage deals={deals} />
                    )}

                    {/* The record slides over the panel's end edge and leaves the table usable beside it. */}
                    {beside ? (
                        <aside
                            aria-label="Open deal"
                            inert={!open}
                            className={cn(
                                'absolute end-0 top-[52px] bottom-0 z-40 w-[400px] border-s border-border/80 bg-card transition-[translate] motion-reduce:transition-none',
                                open ? 'shadow-[0_0_40px_-8px_oklch(0_0_0/0.14)] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] dark:shadow-[0_0_40px_-8px_oklch(0_0_0/0.6)]' : 'translate-x-[calc(var(--dir,1)*100%)] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]'
                            )}>
                            {record ? <DealRecord deal={record} place={place} onStep={step} onClose={closeRecord} /> : null}
                        </aside>
                    ) : null}

                    <div className="pointer-events-none absolute inset-x-0 bottom-14 z-50 flex justify-center px-4">
                        {toast ? (
                            <div key={toast.id} className="pointer-events-auto flex h-10 max-w-full items-center gap-1 rounded-xl bg-foreground ps-3.5 pe-1.5 text-[13px] text-background shadow-lg transition-[opacity,translate,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:scale-[0.97] starting:opacity-0">
                                <span className={cn('truncate', !toast.undo && 'pe-2')}>{toast.text}</span>
                                {toast.undo ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            toast.undo?.()
                                            dismiss()
                                        }}
                                        className="h-7 shrink-0 cursor-pointer rounded-md px-2 font-medium transition-colors duration-150 outline-none hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background/60">
                                        Undo
                                    </button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                    <p role="status" className="sr-only">
                        {toast?.text}
                    </p>
                </main>

                {/* One dim behind search and the form, so moving from one to the other never flashes the page through. */}
                <div aria-hidden className={cn('pointer-events-none fixed inset-0 z-40 bg-black/25 transition-opacity duration-200 dark:bg-black/55', search || draft !== null || leaving ? 'opacity-100' : 'opacity-0')} />
                <SearchDialog
                    open={search}
                    onOpenChange={setSearch}
                    deals={deals}
                    pages={pages}
                    actions={actions}
                    onDeal={openDeal}
                    onNew={startDraft}
                    onHandOver={() => setLeaving(true)}
                />
                <NewDealDialog
                    open={draft !== null}
                    initial={draft ?? ''}
                    onOpenChange={(o) => !o && setDraft(null)}
                    onCreate={(d) => {
                        const id = create(d)
                        setDraft(null)
                        // Land on it: a deal hidden by a filter or a territory would look like it never saved.
                        setTerritory('all')
                        show('all', NO_FILTERS)
                        openDeal(id)
                    }}
                />

                <Sheet side="left" open={nav} onOpenChange={(o: boolean) => (setNav(o), o || setNaming(false))}>
                    <SheetContent overlayClassName="supports-backdrop-filter:backdrop-blur-none" className="w-[272px] max-w-[85vw] bg-(--ground)">
                        <SheetTitle className="sr-only">Navigation</SheetTitle>
                        <Sidebar {...sidebar} naming={naming && !desktop} onClose={() => setNav(false)} className="w-full" />
                    </SheetContent>
                </Sheet>
                <Sheet side="right" open={!beside && !!open} onOpenChange={(o: boolean) => o || openDeal(null)}>
                    <SheetContent overlayClassName="supports-backdrop-filter:backdrop-blur-none" className="w-full max-w-[440px] bg-card">
                        <SheetTitle className="sr-only">{record?.company ?? 'Deal'}</SheetTitle>
                        {record ? <DealRecord deal={record} place={place} onStep={step} onClose={() => openDeal(null)} /> : null}
                    </SheetContent>
                </Sheet>
            </div>
        </AppProvider>
    )
}
