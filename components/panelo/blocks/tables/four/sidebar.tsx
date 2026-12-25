'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Bookmark, Building, ChevronsUpDown, CircleDollarSign, FoldVertical, Inbox, Moon, MoreVertical, Plus, SquareCheck, TrendingUp, Users, X } from '@keyline-icons/react'
import { Building as BuildingFill, CircleDollarSign as DealsFill, Inbox as InboxFill, SquareCheck as TasksFill, TrendingUp as ForecastFill, Users as UsersFill } from '@keyline-icons/react/fill'
import { Menu, MenuCheckboxItem, MenuContent, MenuTrigger } from '@ui-sdk/react/menu'

import { cn } from '@/components/panelo/lib/utils'

import { compact, type Deal, firstName, inTab, isOpen, ME, passes, PEOPLE, type PersonId, PERSON_IDS, sum, TERRITORIES, type TerritoryId, territoryOf, type View } from './data'
import { Face, type Icon, iconButton, insetFocus, KeelMark, menuItem, nth, Picker, popup, raise, setTheme, useGlide } from './parts'

/* -------------------------------------------------------------------------- */
/*  The sidebar, on the page ground: whose pipeline this is (a territory       */
/*  recounts everything), the pages, the team with what each has open, the     */
/*  saved views and you. Teammates and views are places too: one white pill    */
/*  glides to whichever you're in. A 240px column from 1024px, a drawer below. */
/* -------------------------------------------------------------------------- */

export type PageId = 'inbox' | 'deals' | 'companies' | 'contacts' | 'tasks' | 'forecast'
export const PAGES: { id: PageId; label: string; icon: Icon; on: Icon }[] = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, on: InboxFill },
    { id: 'deals', label: 'Deals', icon: CircleDollarSign, on: DealsFill },
    { id: 'companies', label: 'Companies', icon: Building, on: BuildingFill },
    { id: 'contacts', label: 'Contacts', icon: Users, on: UsersFill },
    { id: 'tasks', label: 'Tasks', icon: SquareCheck, on: TasksFill },
    { id: 'forecast', label: 'Forecast', icon: TrendingUp, on: ForecastFill },
]

type Props = {
    /** The deals of every territory, and of the one that's picked. */
    everyone: Deal[]
    deals: Deal[]
    territory: TerritoryId
    onTerritory: (id: TerritoryId) => void
    /** Where you are: `page:deals`, `owner:alma` or `view:over-100k`. */
    here: string
    onPage: (id: PageId) => void
    onOwner: (id: PersonId) => void
    unread: number
    views: View[]
    onView: (view: View) => void
    onRemoveView: (view: View) => void
    /** Naming a new view in place. */
    naming: boolean
    onNaming: (on: boolean) => void
    onAddView: (name: string) => void
    dense: boolean
    onDense: (on: boolean) => void
    /** The phone drawer has a close button. */
    onClose?: () => void
    /** The "Built with Panelo" link at the foot (default on). */
    credit?: boolean
    className?: string
}

const row = cn(
    'relative flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start text-[13.5px] text-foreground/75 transition-[background-color,color] duration-150 ease-out hover:text-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-foreground/55',
    'not-aria-[current=page]:hover:bg-foreground/[0.045] aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:[&>svg]:text-foreground',
    // Until the pill is placed (and with no script) the current row paints itself.
    'not-group-data-glide/nav:aria-[current=page]:bg-card',
    insetFocus
)
const count = 'ms-auto ps-2 text-[12.5px] font-normal text-muted-foreground tabular-nums'

export function Sidebar(props: Props) {
    const { everyone, deals, territory, onTerritory, here, onPage, onOwner, unread, views, onView, onRemoveView, naming, onNaming, onAddView, onClose, credit = true, className } = props
    const { track, pill } = useGlide('[aria-current=page]')
    const counts: Record<PageId, number | null> = {
        inbox: unread || null,
        deals: deals.length,
        companies: deals.length,
        contacts: deals.reduce((n, d) => n + d.people.length, 0),
        // What's due by tonight, not every step there is.
        tasks: deals.filter((d) => d.step && d.step.due <= 0).length || null,
        forecast: null,
    }
    const open = everyone.filter(isOpen)
    return (
        <div className={cn('flex h-full min-h-0 w-[240px] flex-col select-none', className)}>
            <div className="flex h-[60px] shrink-0 items-center gap-1 px-2">
                <Picker
                    label="Territory"
                    triggerLabel={`Keel, ${territoryOf(territory).label}. Switch territory`}
                    value={territory}
                    onPick={onTerritory}
                    options={TERRITORIES.map((t) => ({ id: t.id, label: t.label, meta: compact(sum(t.id === 'all' ? open : open.filter((d) => d.territory === t.id))) }))}
                    menuClassName="w-56"
                    className={cn('flex h-11 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg ps-1.5 pe-2 text-start transition-colors duration-150 hover:bg-foreground/[0.045] data-open:bg-foreground/[0.06]', insetFocus)}
                    trigger={
                        <>
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-background">
                                <KeelMark className="size-[18px]" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-[14px] leading-[18px] font-semibold tracking-[-0.01em]">Keel</span>
                                <span className="block truncate text-[12px] leading-4 text-muted-foreground">{territoryOf(territory).label}</span>
                            </span>
                            <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        </>
                    }
                />
                {onClose ? (
                    <button type="button" aria-label="Close navigation" onClick={onClose} className={iconButton}>
                        <X aria-hidden />
                    </button>
                ) : null}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 [scrollbar-width:none]">
                <div ref={track} className="group/nav relative pt-1">
                    <span ref={pill} aria-hidden className={cn('pointer-events-none absolute top-0 left-0 rounded-lg bg-card opacity-0 group-data-glide/nav:opacity-100 group-data-glide/nav:transition-[translate,width,height] group-data-glide/nav:duration-300 group-data-glide/nav:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none!', raise)} />
                    <nav aria-label="Main">
                        <ul className="flex flex-col gap-0.5">
                            {PAGES.map((p) => {
                                const on = here === `page:${p.id}`
                                const Glyph = on ? p.on : p.icon
                                return (
                                    <li key={p.id}>
                                        <button type="button" aria-current={on ? 'page' : undefined} onClick={() => onPage(p.id)} className={row}>
                                            <Glyph aria-hidden />
                                            {p.label}
                                            {counts[p.id] === null ? null : p.id === 'inbox' ? (
                                                <span className="ms-auto grid h-[18px] min-w-[18px] place-items-center rounded-full bg-foreground px-1.5 text-[11px] font-semibold text-background tabular-nums">
                                                    {counts[p.id]}
                                                    <span className="sr-only"> unread</span>
                                                </span>
                                            ) : (
                                                <span className={count}>
                                                    {counts[p.id]}
                                                    {p.id === 'tasks' ? <span className="sr-only"> due</span> : null}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </nav>

                    <Section title="Team pipeline">
                        {PERSON_IDS.map((p) => (
                            <li key={p}>
                                <button type="button" aria-current={here === `owner:${p}` ? 'page' : undefined} onClick={() => onOwner(p)} className={row}>
                                    <Face id={p} className="-mx-0.5 size-5" />
                                    <span className="truncate">{firstName(p)}</span>
                                    <span className={count}>{compact(sum(deals.filter((d) => d.owner === p && isOpen(d))))}</span>
                                </button>
                            </li>
                        ))}
                    </Section>

                    <Section
                        title="Saved views"
                        action={
                            <button type="button" aria-label="Save this view" onClick={() => onNaming(true)} className={cn(iconButton, 'size-6 rounded-md before:absolute before:-inset-1 [&_svg]:size-3.5')}>
                                <Plus aria-hidden />
                            </button>
                        }>
                        {views.map((v) => (
                            <li key={v.id} className="group/view relative">
                                <button type="button" aria-current={here === `view:${v.id}` ? 'page' : undefined} onClick={() => onView(v)} className={row}>
                                    <Bookmark aria-hidden />
                                    <span className="truncate">{v.label}</span>
                                    <span className={cn(count, 'transition-opacity duration-150 group-focus-within/view:opacity-0 group-hover/view:opacity-0 pointer-coarse:pe-7 pointer-coarse:opacity-100!')}>{deals.filter((d) => passes(d, v.filters) && inTab(d, v.tab)).length}</span>
                                </button>
                                <button type="button" aria-label={`Remove ${v.label}`} onClick={() => onRemoveView(v)} className={cn(iconButton, 'absolute end-1 top-1 size-6 rounded-md opacity-0 group-focus-within/view:opacity-100 group-hover/view:opacity-100 pointer-coarse:opacity-100 [&_svg]:size-3.5')}>
                                    <X aria-hidden />
                                </button>
                            </li>
                        ))}
                        {naming ? <NameView onAdd={onAddView} onCancel={() => onNaming(false)} /> : null}
                    </Section>
                </div>
            </div>

            <div className="shrink-0 px-2 pb-2">
                <Account dense={props.dense} onDense={props.onDense} />
                {/* MIT credit: pass credit={false} to remove. */}
                {credit ? (
                    <a href='https://www.paneloui.com/?ref=built-with' target='_blank' rel='noopener' className='mt-1 block w-fit rounded px-2 py-1 text-[11px] leading-4 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'>
                        Built with Panelo
                    </a>
                ) : null}
            </div>
        </div>
    )
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section aria-label={title} className="mt-6">
            <div className="mb-1 flex h-6 items-center justify-between ps-2 pe-1">
                <h2 className="text-[12.5px] leading-4 text-muted-foreground">{title}</h2>
                {action}
            </div>
            <ul className="flex flex-col gap-0.5">{children}</ul>
        </section>
    )
}

/** Name the filters you have on, in the list where they'll live. Enter keeps it, Escape or an empty name drops it. */
function NameView({ onAdd, onCancel }: { onAdd: (name: string) => void; onCancel: () => void }) {
    const [name, setName] = useState('')
    const field = useRef<HTMLInputElement>(null)
    useEffect(() => {
        const frame = requestAnimationFrame(() => field.current?.focus())
        return () => cancelAnimationFrame(frame)
    }, [])
    const done = () => (name.trim() ? onAdd(name.trim()) : onCancel())
    return (
        <li>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    done()
                }}
                className="flex h-8 items-center gap-2.5 rounded-lg bg-card px-2 ring-2 ring-ring ring-inset">
                <Bookmark aria-hidden className="size-4 shrink-0 text-foreground/55" />
                <input
                    ref={field}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={done}
                    onKeyDown={(e) => {
                        if (e.key !== 'Escape') return
                        e.stopPropagation()
                        onCancel()
                    }}
                    aria-label="Name this view"
                    placeholder="Name this view"
                    maxLength={32}
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-[13.5px]"
                />
            </form>
        </li>
    )
}

/** You, with the two things you'd set for yourself. */
function Account({ dense, onDense }: { dense: boolean; onDense: (on: boolean) => void }) {
    const [dark, setDark] = useState(false)
    const toggle = (on: boolean) => {
        setTheme(on)
        setDark(on)
    }
    const knob = (
        <span aria-hidden className="flex h-4 w-7 items-center rounded-full bg-foreground/20 p-0.5 transition-[background-color] duration-150 group-aria-checked/item:bg-foreground">
            <span className="size-3 rounded-full bg-background shadow-xs transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-aria-checked/item:translate-x-[calc(var(--dir,1)*12px)] motion-reduce:transition-none" />
        </span>
    )
    return (
        <Menu onOpenChange={(open: boolean) => open && setDark(document.documentElement.classList.contains('dark'))}>
            <MenuTrigger aria-label={`${PEOPLE[ME].name}, display settings`} className={cn('flex h-[52px] w-full cursor-pointer items-center gap-2.5 rounded-xl bg-card ps-2.5 pe-3 text-start transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_2%,var(--card))]', raise, insetFocus)}>
                <Face id={ME} className="size-8 text-[11px]" />
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-[18px] font-medium">{PEOPLE[ME].name}</span>
                    <span className="block truncate text-[12px] leading-4 text-muted-foreground">{PEOPLE[ME].role}</span>
                </span>
                <MoreVertical aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </MenuTrigger>
            <MenuContent align="start" side="top" sideOffset={6} className={cn(popup, 'w-56')}>
                <MenuCheckboxItem value="dark" checked={dark} onCheckedChange={toggle} closeOnSelect={false} className={cn(menuItem, 'group/item')} style={nth(1)}>
                    <Moon aria-hidden />
                    <span className="flex-1">Dark mode</span>
                    {knob}
                </MenuCheckboxItem>
                <MenuCheckboxItem value="dense" checked={dense} onCheckedChange={onDense} closeOnSelect={false} className={cn(menuItem, 'group/item')} style={nth(0)}>
                    <FoldVertical aria-hidden />
                    <span className="flex-1">Compact rows</span>
                    {knob}
                </MenuCheckboxItem>
            </MenuContent>
        </Menu>
    )
}
