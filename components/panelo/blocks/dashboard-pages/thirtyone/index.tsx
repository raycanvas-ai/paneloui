'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, Columns3, List, PanelLeft, Plus, Search, X } from '@keyline-icons/react'

import { useMedia } from '@/components/panelo/hooks/use-media'
import { Sheet, SheetContent, SheetTitle } from '@/components/panelo/ui/sheet'
import { cn } from '@/components/panelo/lib/utils'

import { AppProvider, useFilms } from './app'
import { Board } from './board'
import { isOpen, money, type ProducerId, PRODUCERS, total, type Film, FILMS } from './data'
import { NewFilm } from './dialog'
import { CalendarPage, ListPage, PaymentsPage, PeoplePage } from './pages'
import { type Icon, iconButton, insetFocus, palette, primary } from './parts'
import { FilmDrawer } from './record'
import { type PageId, PAGES, Sidebar } from './sidebar'

/* -------------------------------------------------------------------------- */
/*  Film pipeline (dashboard-pages/thirtyone): a small film studio in its app shell. A board of */
/*  films with a still each, and a drawer that comes in over it with the whole */
/*  film: its schedule drawn to scale, calls, budgets and payments. The board stays where it was behind the drawer.                  */
/* -------------------------------------------------------------------------- */

type ViewId = 'board' | 'list' | 'calendar'
const VIEWS: { id: ViewId; label: string; icon: Icon }[] = [
    { id: 'board', label: 'Board', icon: Columns3 },
    { id: 'list', label: 'List', icon: List },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
]
const typing = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('input:not([type=radio]):not([type=checkbox]), textarea, select, [role=menu]')

export default function FilmPipeline({ films: initial = FILMS, startOpen = null }: { films?: Film[]; startOpen?: string | null }) {
    const { toast, dismiss, create, ...store } = useFilms(initial)
    const { films } = store
    const [page, setPage] = useState<PageId>('films')
    const [view, setView] = useState<ViewId>('board')
    const [query, setQuery] = useState('')
    const [producer, setProducer] = useState<ProducerId | 'all'>('all')
    const [openId, setOpenId] = useState(startOpen)
    const [adding, setAdding] = useState(false)
    const [folded, setFolded] = useState(false)
    const [nav, setNav] = useState(false)
    const search = useRef<HTMLInputElement>(null)
    const desktop = useMedia('(min-width: 1024px)')
    const phone = !useMedia('(min-width: 768px)')

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        return films.filter((t) => (producer === 'all' || t.producer === producer) && (!q || [t.title, t.where, String(t.ref), ...t.stops.map((s) => s.place), ...t.people.map((p) => p.name)].some((x) => x.toLowerCase().includes(q))))
    }, [films, query, producer])

    const open = films.find((t) => t.id === openId) ?? null
    // Keep the last film drawn while the drawer slides out.
    const last = useRef<Film | null>(null)
    if (open) last.current = open
    const film = open ?? last.current
    const column = shown.filter((t) => t.stage === film?.stage)
    const place = { at: column.findIndex((t) => t.id === film?.id), of: column.length }
    const step = (by: 1 | -1) => column[place.at + by] && setOpenId(column[place.at + by].id)

    const startDraft = useCallback(() => setAdding(true), [])
    const app = { ...store, shown, openFilm: setOpenId, startDraft }

    useEffect(() => {
        if (!toast) return
        const id = setTimeout(dismiss, toast.undo ? 6000 : 3600)
        return () => clearTimeout(id)
    }, [toast, dismiss])

    // / searches, N starts a film, J and K step through the column. The drawer handles Escape itself.
    const keys = useRef<(e: KeyboardEvent) => void>(null)
    useEffect(() => {
        keys.current = (e) => {
            if (e.defaultPrevented || adding || nav || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
            const key = e.key.toLowerCase()
            if (open) (key === 'j' || key === 'k') && step(key === 'j' ? 1 : -1)
            else if (key === 'n') (e.preventDefault(), startDraft())
            else if (key === '/') (e.preventDefault(), search.current?.focus())
        }
    })
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => keys.current?.(e)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    const live = shown.filter(isOpen)
    const sidebar = { page, onPage: (id: PageId) => (setPage(id), setNav(false)), producer, onProducer: setProducer }
    const note = toast ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-50 flex justify-center px-4">
            <div key={toast.id} className="pointer-events-auto flex h-10 max-w-full items-center gap-1 rounded-xl bg-foreground ps-3.5 pe-1.5 text-[13px] text-background shadow-lg transition-[opacity,translate,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:scale-[0.97] starting:opacity-0">
                <span className={cn('truncate', !toast.undo && 'pe-2')}>{toast.text}</span>
                {toast.undo ? (
                    <button
                        type="button"
                        onClick={() => {
                            toast.undo?.()
                            dismiss()
                        }}
                        className="h-7 shrink-0 cursor-pointer rounded-lg px-2.5 font-medium transition-colors duration-150 outline-none hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background/60">
                        Undo
                    </button>
                ) : null}
            </div>
        </div>
    ) : null

    return (
        <AppProvider value={app}>
            <div className={cn('flex h-svh overflow-hidden bg-(--ground) font-sans text-foreground antialiased', palette)}>
                <div inert={folded} className={cn('hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none lg:block', folded ? 'w-2' : 'w-[232px]')}>
                    <Sidebar {...sidebar} />
                </div>

                <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-card lg:my-2 lg:me-2 lg:rounded-2xl lg:shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_1px_3px_oklch(0_0_0/0.05)] dark:lg:shadow-[0_0_0_1px_oklch(1_0_0/0.1)]">
                    <header className="shrink-0 border-b border-border/70 px-4 sm:px-5">
                        <div className="flex h-14 items-center gap-2">
                            <button type="button" aria-label={desktop ? (folded ? 'Show the sidebar' : 'Hide the sidebar') : 'Open navigation'} aria-expanded={desktop ? !folded : nav} onClick={() => (desktop ? setFolded(!folded) : setNav(true))} className={cn(iconButton, '-ms-1.5')}>
                                <PanelLeft aria-hidden className="rtl:-scale-x-100" />
                            </button>
                            <h1 className="text-[16px] font-semibold tracking-[-0.015em]">{PAGES.find((p) => p.id === page)!.label}</h1>
                            <p className="me-auto min-w-0 truncate ps-1 pt-px text-[13px] text-muted-foreground tabular-nums">
                                {page === 'films' ? (
                                    <bdi className="max-sm:hidden">
                                        {live.length} open, worth {money(total(live))}
                                    </bdi>
                                ) : null}
                            </p>
                            <div className="relative w-60 max-sm:w-32">
                                <Search aria-hidden className="pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground" />
                                <input ref={search} type="search" aria-label="Find a film" aria-keyshortcuts="/" placeholder="Find" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), e.currentTarget.blur())} className="h-9 w-full rounded-[10px] bg-(--well) ps-8 pe-8 text-base outline-none placeholder:text-(--quiet) focus:ring-2 focus:ring-ring sm:text-[13px] [&::-webkit-search-cancel-button]:hidden" />
                                {query ? (
                                    <button type="button" aria-label="Clear" onClick={() => (setQuery(''), search.current?.focus())} className={cn('absolute end-1 top-1 grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground', insetFocus)}>
                                        <X aria-hidden className="size-4" />
                                    </button>
                                ) : null}
                            </div>
                            <button type="button" aria-label="New film" aria-haspopup="dialog" aria-keyshortcuts="N" onClick={startDraft} className={cn(primary, 'ps-2.5 max-sm:w-9 max-sm:px-0')}>
                                <Plus aria-hidden />
                                <span className="max-sm:hidden">New film</span>
                            </button>
                        </div>
                        <div className={cn('flex h-10 items-stretch gap-5', page !== 'films' && 'hidden')}>
                            {VIEWS.map((v) => (
                                <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className={cn('relative flex cursor-pointer items-center gap-1.5 rounded-md text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground [&_svg]:size-4', insetFocus)}>
                                    <v.icon aria-hidden />
                                    {v.label}
                                    {view === v.id ? <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-foreground" /> : null}
                                </button>
                            ))}
                            {producer === 'all' ? null : (
                                <button type="button" onClick={() => setProducer('all')} className={cn('ms-auto flex cursor-pointer items-center gap-1.5 self-center rounded-lg bg-foreground/[0.06] py-1 ps-2 pe-1.5 text-[12.5px] font-medium transition-colors duration-150 hover:bg-foreground/[0.1]', insetFocus)}>
                                    <span className="max-sm:sr-only">Only</span> {PRODUCERS[producer].name}
                                    <X aria-label="Show everyone’s" className="size-3.5" />
                                </button>
                            )}
                        </div>
                    </header>

                    {page === 'people' ? <PeoplePage /> : page === 'payments' ? <PaymentsPage /> : view === 'board' ? <Board view={`${query}|${producer}`} /> : view === 'list' ? <ListPage /> : <CalendarPage />}
                    {open ? null : note}
                    <p role="status" className="sr-only">
                        {toast?.text}
                    </p>
                </main>

                <Sheet side="start" open={nav && !desktop} onOpenChange={setNav}>
                    <SheetContent overlayClassName="bg-black/40 supports-backdrop-filter:backdrop-blur-none" className="w-[248px] items-center bg-(--ground)">
                        <SheetTitle className="sr-only">Navigation</SheetTitle>
                        <Sidebar {...sidebar} onClose={() => setNav(false)} />
                    </SheetContent>
                </Sheet>
                <FilmDrawer open={!!open} phone={phone} film={film} place={place} onStep={step} onClose={() => setOpenId(null)} toast={open ? note : null} />
                <NewFilm
                    open={adding}
                    onClose={() => setAdding(false)}
                    onCreate={(d) => {
                        const id = create(d)
                        setAdding(false)
                        // Land on it: a film hidden by a filter would look like it never saved.
                        setQuery('')
                        setProducer('all')
                        setPage('films')
                        setOpenId(id)
                    }}
                />
            </div>
        </AppProvider>
    )
}
