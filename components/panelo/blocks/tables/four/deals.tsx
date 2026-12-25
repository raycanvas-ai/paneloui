'use client'

import { type ReactNode, useMemo, useState } from 'react'
import { Archive, ArrowUpDown, Bookmark, Check, ChevronDown, ChevronRight, Layers, ListFilter, Upload, UserPlus, X } from '@keyline-icons/react'
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubTrigger, MenuTrigger } from '@ui-sdk/react/menu'
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { compact, countFilters, type Deal, describe, downloadCsv, type Filters, GROUPS, type GroupKey, inTab, money, NO_FILTERS, passes, plural, type Sort, sortDeals, SORTS, STAGES, sum, type Tab, TABS, weighted } from './data'
import { Overview } from './overview'
import { Choices, focusRing, iconButton, insetFocus, menuItem, menuSeparator, nth, type Option, outline, Picker, popup, stageOptions, SubContent } from './parts'
import { DealsTable, ownerOptions } from './table'

/* -------------------------------------------------------------------------- */
/*  The deals page: the overview, then a bar of tabs and controls that sticks  */
/*  while the table scrolls under it, and a foot that adds up what's in view.  */
/*  Pick rows and the foot adds up the picked ones and offers to change them.  */
/* -------------------------------------------------------------------------- */

export type ViewState = { tab: Tab; filters: Filters; sort: Sort; group: GroupKey }
export const START: ViewState = { tab: 'all', filters: NO_FILTERS, sort: { key: 'value', desc: true }, group: 'none' }

type Props = { deals: Deal[]; target: number; view: ViewState; onView: (patch: Partial<ViewState>) => void; onSaveView: () => void; dense: boolean }

export function DealsPage({ deals, target, view, onView, onSaveView, dense }: Props) {
    const { openDeal } = useApp()
    const { tab, filters, sort, group } = view
    const [hot, setHot] = useState<string | null>(null)
    const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

    const passing = useMemo(() => deals.filter((d) => passes(d, filters)), [deals, filters])
    const shown = useMemo(() => sortDeals(passing.filter((d) => inTab(d, tab)), sort), [passing, tab, sort])
    const lit = useMemo(() => new Set(shown.map((d) => d.id)), [shown])
    const picked = shown.filter((d) => selected.has(d.id))

    const select = (ids: string[], on: boolean) =>
        setSelected((s) => {
            const next = new Set(s)
            ids.forEach((id) => (on ? next.add(id) : next.delete(id)))
            return next
        })
    const setFilters = (patch: Partial<Filters>) => onView({ filters: { ...filters, ...patch } })
    const exportCsv = () => downloadCsv(picked.length ? picked : shown, 'deals.csv')

    return (
        <>
            <Tabs value={tab} onValueChange={(v: unknown) => v && onView({ tab: v as Tab })} className="@container/main min-h-0 flex-1 scroll-pt-32 scroll-pb-2 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                <Overview deals={deals} target={target} lit={lit} hot={hot} onHot={setHot} stage={filters.stage} onStage={(stage) => setFilters({ stage })} onOpen={openDeal} onOverdue={() => onView({ tab: 'overdue', filters: NO_FILTERS })} />

                <div className="sticky top-0 z-20 flex h-[92px] flex-col border-b border-border/80 bg-card @min-[980px]/main:h-12 @min-[980px]/main:flex-row @min-[980px]/main:items-center @min-[980px]/main:justify-between">
                    <TabsList aria-label="Deals" className="relative flex h-12 min-w-0 shrink-0 gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:px-5 @max-[980px]/main:shadow-[inset_0_-1px_0_color-mix(in_oklab,var(--border)_60%,transparent)]">
                        {TABS.map((t) => (
                            <TabsTab
                                key={t.id}
                                value={t.id}
                                className={cn('group/tab flex h-12 shrink-0 cursor-pointer items-center gap-1.5 text-[13.5px] whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground data-selected:font-medium data-selected:text-foreground', insetFocus, 'rounded-md')}>
                                <span className="@max-[460px]/main:hidden">{t.label}</span>
                                <span className="@min-[460.02px]/main:hidden">{t.short}</span>
                                <span className={cn('text-[12.5px] font-normal tabular-nums', t.id === 'overdue' && passing.some((d) => inTab(d, 'overdue')) ? 'text-(--late)' : 'text-muted-foreground')}>{passing.filter((d) => inTab(d, t.id)).length}</span>
                            </TabsTab>
                        ))}
                        <TabsIndicator className="absolute bottom-0 left-(--active-tab-left) h-[2px] w-(--active-tab-width) rounded-full bg-foreground transition-[left,width] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
                    </TabsList>

                    <div className="flex h-11 shrink-0 items-center gap-2 px-4 sm:px-5 @min-[980px]/main:h-12 @min-[980px]/main:ps-2">
                        <FilterMenu filters={filters} onFilters={setFilters} onSaveView={onSaveView} />
                        <Picker label="Group by" triggerLabel={`Group by: ${GROUPS.find((g) => g.id === group)!.label}`} value={group} options={GROUPS} onPick={(g) => onView({ group: g })} className={outline} trigger={<Setting icon={<Layers aria-hidden />} name="Group" value={GROUPS.find((g) => g.id === group)!.label} />} />
                        <SortMenu sort={sort} onSort={(s) => onView({ sort: s })} />
                        <button type="button" aria-label="Export as CSV" onClick={exportCsv} disabled={!shown.length} className={cn(outline, '@max-[640px]/main:ms-auto @max-[640px]/main:w-8 @max-[640px]/main:justify-center @max-[640px]/main:px-0')}>
                            <Upload aria-hidden />
                            <span className="@max-[640px]/main:hidden">Export</span>
                        </button>
                    </div>
                </div>

                {/* One panel follows the tab: rows switch at once, and the gliding line is the cue. */}
                <TabsPanel value={tab} className="outline-none">
                    <DealsTable
                        deals={shown}
                        group={group}
                        sort={sort}
                        onSort={(key) => onView({ sort: { key, desc: sort.key === key ? !sort.desc : SORTS.find((s) => s.id === key)!.desc } })}
                        selected={selected}
                        onSelect={select}
                        compact={dense}
                        hot={hot}
                        onHot={setHot}
                        stick="top-[92px] @min-[980px]/main:top-12"
                        empty={<Empty tab={tab} filtered={countFilters(filters) > 0} onReset={() => onView({ tab: 'all', filters: NO_FILTERS })} />}
                    />
                </TabsPanel>
            </Tabs>
            <Foot shown={shown} picked={picked} onClear={() => setSelected(new Set())} onExport={exportCsv} />
        </>
    )
}

/** A control's name in grey, then what it's set to. On a phone an icon stands in for the name. */
function Setting({ icon, name, value }: { icon: ReactNode; name: string; value: string }) {
    return (
        <>
            <span className="grid @min-[640px]/main:hidden">{icon}</span>
            <span className="font-normal text-muted-foreground @max-[640px]/main:hidden">{name}</span>
            <span className="truncate">{value}</span>
            <ChevronDown aria-hidden className="size-3.5! @max-[460px]/main:hidden" />
        </>
    )
}

/* --------------------------------- Controls ------------------------------- */

const ANY = 'any'
const any = (label: string): Option<string> => ({ id: ANY, label })
const VALUES = [25_000, 50_000, 100_000]
const IDLE = [5, 10]

function FilterMenu({ filters, onFilters, onSaveView }: { filters: Filters; onFilters: (patch: Partial<Filters>) => void; onSaveView: () => void }) {
    const on = countFilters(filters)
    const rows: { name: string; value: string; options: Option<string>[]; onPick: (v: string) => void }[] = [
        { name: 'Owner', value: filters.owner ?? ANY, options: [any('Anyone'), ...ownerOptions], onPick: (v) => onFilters({ owner: v === ANY ? null : (v as Filters['owner']) }) },
        { name: 'Stage', value: filters.stage ?? ANY, options: [any('Any stage'), ...stageOptions(STAGES)], onPick: (v) => onFilters({ stage: v === ANY ? null : (v as Filters['stage']) }) },
        { name: 'Value', value: String(filters.min ?? ANY), options: [any('Any value'), ...VALUES.map((n) => ({ id: String(n), label: `Over ${compact(n)}` }))], onPick: (v) => onFilters({ min: v === ANY ? null : Number(v) }) },
        { name: 'Quiet for', value: String(filters.idle ?? ANY), options: [any('Any time'), ...IDLE.map((n) => ({ id: String(n), label: `${n} days or more` }))], onPick: (v) => onFilters({ idle: v === ANY ? null : Number(v) }) },
    ]
    return (
        <span className="flex min-w-0 items-center">
            <Menu>
                <MenuTrigger aria-label={on ? `Filter: ${describe(filters)}` : 'Filter'} className={cn(outline, 'min-w-0 shrink', on > 0 && 'pe-8')}>
                    <ListFilter aria-hidden />
                    <span className="max-w-44 truncate @max-[640px]/main:max-w-24">{on ? describe(filters) : 'Filter'}</span>
                </MenuTrigger>
                <MenuContent align="end" sideOffset={6} className={cn(popup, 'w-60')}>
                    {rows.map((r, i) => (
                        <MenuSub key={r.name}>
                            <MenuSubTrigger className={menuItem} style={nth(i)}>
                                <span className="flex-1">{r.name}</span>
                                <span className={cn('text-[13px]', r.value === ANY ? 'text-muted-foreground' : 'font-medium text-foreground')}>{r.options.find((o) => o.id === r.value)?.label}</span>
                                <ChevronRight aria-hidden className="size-3.5! rtl:-scale-x-100" />
                            </MenuSubTrigger>
                            <SubContent>
                                <Choices label={r.name} value={r.value} options={r.options} onPick={r.onPick} />
                            </SubContent>
                        </MenuSub>
                    ))}
                    <MenuSeparator className={menuSeparator} />
                    <MenuItem onSelect={onSaveView} className={menuItem} style={nth(4)}>
                        <Bookmark aria-hidden />
                        Save as a view
                    </MenuItem>
                </MenuContent>
            </Menu>
            {on ? (
                <button type="button" aria-label="Clear filters" onClick={() => onFilters(NO_FILTERS)} className={cn(iconButton, '-ms-7 me-1 size-6 rounded-md before:absolute before:-inset-1 [&_svg]:size-3.5')}>
                    <X aria-hidden />
                </button>
            ) : null}
        </span>
    )
}

function SortMenu({ sort, onSort }: { sort: Sort; onSort: (s: Sort) => void }) {
    const now = SORTS.find((s) => s.id === sort.key)!
    const flipped = sort.desc !== now.desc
    return (
        <Menu>
            <MenuTrigger aria-label={`Sort by: ${now.label}${flipped ? ', reversed' : ''}`} className={outline}>
                <Setting icon={<ArrowUpDown aria-hidden />} name="Sort" value={now.label} />
            </MenuTrigger>
            <MenuContent align="end" sideOffset={6} className={cn(popup, 'w-48')}>
                <Choices label="Sort by" value={sort.key} options={SORTS} onPick={(key) => onSort({ key, desc: SORTS.find((s) => s.id === key)!.desc })} />
                <MenuSeparator className={menuSeparator} />
                <MenuCheckboxItem value="reverse" checked={flipped} onCheckedChange={() => onSort({ ...sort, desc: !sort.desc })} className={cn(menuItem, 'group/item')} style={nth(5)}>
                    <span className="flex-1">Reverse</span>
                    <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
                </MenuCheckboxItem>
            </MenuContent>
        </Menu>
    )
}

/* ----------------------------------- Foot --------------------------------- */

function Foot({ shown, picked, onClear, onExport }: { shown: Deal[]; picked: Deal[]; onClear: () => void; onExport: () => void }) {
    const { moveTo, assign, archive } = useApp()
    const list = picked.length ? picked : shown
    const ids = picked.map((d) => d.id)
    const total = sum(list)
    const worth = weighted(list)
    const action = cn(outline, 'h-7 rounded-md max-md:w-7 max-md:justify-center max-md:px-0 max-md:[&>span]:sr-only')
    return (
        <footer className="flex h-11 shrink-0 items-center gap-x-6 border-t border-border/80 bg-card px-4 text-[13px] whitespace-nowrap text-muted-foreground tabular-nums sm:px-5">
            <p role="status" className="flex min-w-0 items-center gap-x-6">
                <span className={cn(picked.length > 0 && 'font-medium text-foreground')}><bdi>{picked.length ? `${picked.length} selected` : plural(shown.length, 'deal')}</bdi></span>
                <span className={cn(picked.length > 0 && 'max-[360px]:hidden')}>
                    <span className="max-sm:sr-only">Value </span>
                    <span className="font-medium text-foreground">{money(total)}</span>
                </span>
                <span className={cn('max-sm:hidden', picked.length > 0 && 'max-lg:hidden')}>
                    Weighted <span className="font-medium text-foreground">{money(worth)}</span>
                </span>
                <span className={cn('max-md:hidden', picked.length > 0 && 'max-xl:hidden')}>
                    Chance <span className="font-medium text-foreground">{total ? Math.round((worth / total) * 100) : 0}%</span>
                </span>
            </p>
            {picked.length ? (
                <div role="group" aria-label="Change the selected deals" className="ms-auto flex items-center gap-1.5">
                    <Picker label="Stage" side="top" align="end" triggerLabel="Move to a stage" value={picked.every((d) => d.stage === picked[0].stage) ? picked[0].stage : ('' as 'lead')} options={stageOptions(STAGES)} onPick={(s) => moveTo(ids, s)} className={action} trigger={<><Layers aria-hidden /><span>Stage</span></>} />
                    <Picker label="Owner" side="top" align="end" triggerLabel="Hand to someone" value={picked.every((d) => d.owner === picked[0].owner) ? picked[0].owner : ('' as 'alma')} options={ownerOptions} onPick={(p) => assign(ids, p)} className={action} trigger={<><UserPlus aria-hidden /><span>Hand to</span></>} />
                    <button type="button" onClick={onExport} className={action}>
                        <Upload aria-hidden />
                        <span>Export</span>
                    </button>
                    <button type="button" onClick={() => archive(ids)} className={action}>
                        <Archive aria-hidden />
                        <span>Archive</span>
                    </button>
                    <button type="button" aria-label="Clear the selection" onClick={onClear} className={cn(iconButton, 'size-7 rounded-md [&_svg]:size-4')}>
                        <X aria-hidden />
                    </button>
                </div>
            ) : null}
        </footer>
    )
}

function Empty({ tab, filtered, onReset }: { tab: Tab; filtered: boolean; onReset: () => void }) {
    const clear = tab === 'overdue' && !filtered
    return (
        <div className="grid justify-items-center px-5 py-20 text-center">
            <p className="text-[14px] font-medium">{clear ? 'Nothing is overdue' : 'No deals match'}</p>
            <p className="mt-1 max-w-72 text-[13.5px] leading-5 text-pretty text-muted-foreground">{clear ? 'Every open deal has a next step still ahead of it.' : 'Nothing in the pipeline fits this tab and these filters.'}</p>
            <button type="button" onClick={onReset} className={cn(outline, 'mt-4 px-3', focusRing)}>
                Show all deals
            </button>
        </div>
    )
}
