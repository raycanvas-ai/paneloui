'use client'

import { type ReactNode, type Ref, useId, useState } from 'react'
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Download, Search, SquareActivity, User, X } from '@keyline-icons/react'
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from '@ui-sdk/react/menu'

import { Checkbox } from '@/components/panelo/ui/checkbox'
import { cn } from '@/components/panelo/lib/utils'

import { ACTIVITIES, type Activity, AUTHOR_IDS, AUTHORS, type AuthorId, dateOf, downloadCsv, type Kind, kindOf, KINDS, type RangeId, RANGES, recordKey, sentenceOf, subjectOf, timeOf, toneOf } from './data'
import { Face, focusRing, KIND_ICON, menuItem, menuLabel, menuSeparator, outline, popup, press, raise } from './parts'

/* -------------------------------------------------------------------------- */
/*  One audit log: a title and Export, filters by kind, author and range with  */
/*  a search, the table of changes, then where you are and the pager. The log */
/*  tab shows every record; a record's tab shows only its own history.        */
/* -------------------------------------------------------------------------- */

export type Rec = Pick<Activity, 'kind' | 'name'>

const SIZES = [15, 30, 50]

/** A checkbox inked in the text colour, so selection reads without adding a second accent. Its hit area is the 40px cell. */
const box = 'relative size-4 rounded-[4.5px] before:absolute before:-inset-3 border-foreground/20 shadow-none data-checked:border-foreground data-checked:bg-foreground data-checked:text-background data-indeterminate:border-foreground data-indeterminate:bg-foreground data-indeterminate:text-background dark:bg-transparent [&_svg]:size-3'

/** A pager key: 32px square, raised; the current page wears the accent as a 1.5px inset ring. */
const key = cn(
    'grid h-8 min-w-8 cursor-pointer place-items-center rounded-lg bg-card px-2 text-[13.5px] font-medium text-foreground transition-[background-color,box-shadow,scale,opacity] duration-150 ease-out hover:bg-foreground/[0.03] disabled:pointer-events-none disabled:opacity-40 aria-[current=page]:shadow-[inset_0_0_0_1.5px_var(--al-accent)] [&_svg]:size-4 [&_svg]:text-foreground/70',
    raise,
    press,
    focusRing
)

/** The check for a menu row: a small box that inks in when the row is on. */
function MenuCheck() {
    return (
        <span aria-hidden className="grid size-4 shrink-0 place-items-center rounded-[4.5px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_22%,transparent)] transition-[background-color,box-shadow] duration-150 group-aria-checked/item:bg-foreground group-aria-checked/item:shadow-none">
            <Check className="size-3! text-background! opacity-0 transition-opacity duration-150 group-aria-checked/item:opacity-100" strokeWidth={2.25} />
        </span>
    )
}

/** What a row changed to, on a hairline chip. A dot says what it means: green when something went live or was done, red when it was undone or removed. */
function Change({ value }: { value: string }) {
    const tone = toneOf(value)
    return (
        <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-card px-2 text-[13px] whitespace-nowrap shadow-[inset_0_0_0_1px_var(--border)]">
            {tone === 'neutral' ? null : <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', tone === 'good' ? 'bg-(--tone-green-solid)' : 'bg-(--destructive)')} />}
            {value}
        </span>
    )
}

function Trigger({ icon, label, active }: { icon: ReactNode; label: string; active: boolean }) {
    return (
        <MenuTrigger className={cn(outline, 'ps-2.5 pe-2.5', active && 'text-foreground')}>
            {icon}
            <span className="max-w-40 truncate">{label}</span>
            <ChevronDown aria-hidden className="size-3.5! text-muted-foreground!" />
        </MenuTrigger>
    )
}

type Props = {
    /** A record's tab: only its rows, and no kind filter. */
    record?: Rec
    /** Open a record in its own tab. */
    onOpen?: (r: Rec) => void
    searchRef?: Ref<HTMLInputElement>
}

export function AuditLog({ record, onOpen, searchRef }: Props) {
    const startRange: RangeId = record ? 'all' : '7d'
    const [kinds, setKinds] = useState<Kind[]>([])
    const [authors, setAuthors] = useState<AuthorId[]>([])
    const [range, setRange] = useState<RangeId>(startRange)
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(15)
    const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
    const titleId = useId()

    const base = record ? ACTIVITIES.filter((a) => recordKey(a) === recordKey(record)) : ACTIVITIES
    const days = RANGES.find((r) => r.id === range)!.days
    const inRange = base.filter((a) => a.day < days)
    const q = query.trim().toLowerCase()
    const shown = inRange.filter(
        (a) => (!kinds.length || kinds.includes(a.kind)) && (!authors.length || authors.includes(a.author)) && (!q || `${sentenceOf(a)} ${AUTHORS[a.author].name}`.toLowerCase().includes(q))
    )
    const pages = Math.max(1, Math.ceil(shown.length / size))
    const current = Math.min(page, pages - 1)
    const rows = shown.slice(current * size, (current + 1) * size)
    const first = Math.max(0, Math.min(current - 2, pages - 5))
    const keys = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i)
    const filtered = kinds.length > 0 || authors.length > 0 || q !== '' || range !== startRange

    // Every filter starts again from the first page.
    const refilter = (apply: () => void) => {
        apply()
        setPage(0)
    }
    const reset = () =>
        refilter(() => {
            setKinds([])
            setAuthors([])
            setQuery('')
            setRange(startRange)
        })

    const onPage = rows.filter((a) => selected.has(a.id)).length
    const allOnPage = rows.length > 0 && onPage === rows.length
    const pick = (ids: string[], on: boolean) =>
        setSelected((s) => {
            const next = new Set(s)
            ids.forEach((id) => (on ? next.add(id) : next.delete(id)))
            return next
        })

    const title = record ? subjectOf(record) : 'Audit log'
    const exportCsv = () => {
        const out = selected.size ? ACTIVITIES.filter((a) => selected.has(a.id)) : shown
        downloadCsv(out, `${title.toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, '')}.csv`)
    }

    const kindLabel = kinds.length === 0 ? 'Any activities' : kinds.length === 1 ? kindOf(kinds[0]).plural : `${kinds.length} activity types`
    const authorLabel = authors.length === 0 ? 'Any author' : authors.length === 1 ? AUTHORS[authors[0]].name : `${authors.length} authors`
    const rangeLabel = RANGES.find((r) => r.id === range)!.label

    return (
        <section aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col px-3 pt-3 pb-3 sm:px-4 sm:pt-3.5">
            <header className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h1 id={titleId} className="truncate text-[20px] leading-7 font-semibold tracking-[-0.01em]">
                        {title}
                    </h1>
                    <p className="text-[13.5px] leading-5 text-pretty text-muted-foreground">{record ? `Every change to this ${kindOf(record.kind).label.toLowerCase()}, newest first.` : 'A timeline of all your store activities.'}</p>
                </div>
                <button type="button" onClick={exportCsv} className={cn(outline, 'mt-2')}>
                    <Download aria-hidden />
                    {selected.size ? `Export ${selected.size} as CSV` : 'Export as CSV'}
                </button>
            </header>

            <div className="mt-[22px] flex flex-wrap items-center gap-2">
                {record ? null : (
                    <Menu>
                        <Trigger icon={<SquareActivity aria-hidden />} label={kindLabel} active={kinds.length > 0} />
                        <MenuContent align="start" sideOffset={6} className={cn(popup, 'w-60')}>
                            <MenuGroup aria-label="Activity types">
                                <p aria-hidden className={menuLabel}>
                                    Activity types
                                </p>
                                {KINDS.map((k) => {
                                    const Glyph = KIND_ICON[k.id]
                                    return (
                                        <MenuCheckboxItem
                                            key={k.id}
                                            value={k.id}
                                            closeOnSelect={false}
                                            checked={kinds.includes(k.id)}
                                            onCheckedChange={(on: boolean) => refilter(() => setKinds((ks) => (on ? [...ks, k.id] : ks.filter((x) => x !== k.id))))}
                                            className={cn(menuItem, 'group/item')}>
                                            <MenuCheck />
                                            <Glyph aria-hidden />
                                            <span className="flex-1">{k.plural}</span>
                                            <span className="text-[12px] text-muted-foreground tabular-nums">{inRange.filter((a) => a.kind === k.id).length}</span>
                                        </MenuCheckboxItem>
                                    )
                                })}
                            </MenuGroup>
                            <MenuSeparator className={menuSeparator} />
                            <MenuItem disabled={!kinds.length} onSelect={() => refilter(() => setKinds([]))} className={cn(menuItem, 'data-disabled:opacity-45')}>
                                Show any activity
                            </MenuItem>
                        </MenuContent>
                    </Menu>
                )}

                <Menu>
                    <Trigger icon={<User aria-hidden />} label={authorLabel} active={authors.length > 0} />
                    <MenuContent align="start" sideOffset={6} className={cn(popup, 'w-56')}>
                        <MenuGroup aria-label="Authors">
                            <p aria-hidden className={menuLabel}>
                                Authors
                            </p>
                            {AUTHOR_IDS.map((id) => (
                                <MenuCheckboxItem
                                    key={id}
                                    value={id}
                                    closeOnSelect={false}
                                    checked={authors.includes(id)}
                                    onCheckedChange={(on: boolean) => refilter(() => setAuthors((as) => (on ? [...as, id] : as.filter((x) => x !== id))))}
                                    className={cn(menuItem, 'group/item')}>
                                    <MenuCheck />
                                    <Face id={id} />
                                    <span className="flex-1 truncate">{AUTHORS[id].name}</span>
                                </MenuCheckboxItem>
                            ))}
                        </MenuGroup>
                        <MenuSeparator className={menuSeparator} />
                        <MenuItem disabled={!authors.length} onSelect={() => refilter(() => setAuthors([]))} className={cn(menuItem, 'data-disabled:opacity-45')}>
                            Show any author
                        </MenuItem>
                    </MenuContent>
                </Menu>

                <Menu>
                    <Trigger icon={<CalendarDays aria-hidden />} label={rangeLabel} active={range !== startRange} />
                    <MenuContent align="start" sideOffset={6} className={cn(popup, 'w-48')}>
                        <MenuRadioGroup value={range} onValueChange={(v: unknown) => refilter(() => setRange(v as RangeId))}>
                            {RANGES.map((r) => (
                                <MenuRadioItem key={r.id} value={r.id} closeOnSelect className={cn(menuItem, 'group/item')}>
                                    <span className="flex-1">{r.label}</span>
                                    <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
                                </MenuRadioItem>
                            ))}
                        </MenuRadioGroup>
                    </MenuContent>
                </Menu>

                <div className="relative w-full sm:ms-auto sm:w-[288px]">
                    <Search aria-hidden className="pointer-events-none absolute start-2.5 top-2 size-4 text-muted-foreground" />
                    <input
                        ref={searchRef}
                        type="search"
                        value={query}
                        onChange={(e) => refilter(() => setQuery(e.target.value))}
                        onKeyDown={(e) => {
                            if (e.key !== 'Escape') return
                            if (query) refilter(() => setQuery(''))
                            else e.currentTarget.blur()
                        }}
                        placeholder="Search by activity name, author…"
                        aria-label="Search activities"
                        aria-keyshortcuts="/"
                        name="q"
                        autoComplete="off"
                        spellCheck={false}
                        className={cn('h-8 w-full rounded-lg bg-card ps-8.5 pe-8 text-base text-foreground sm:text-[13.5px] outline-none placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none', raise)}
                    />
                    {query ? null : (
                        <kbd aria-hidden className="pointer-events-none absolute end-1.5 top-1.5 grid h-5 min-w-5 place-items-center rounded-[5px] bg-foreground/[0.05] px-1.5 font-sans text-[11px] font-medium text-muted-foreground">
                            /
                        </kbd>
                    )}
                    {query ? (
                        <button type="button" aria-label="Clear search" onClick={() => refilter(() => setQuery(''))} className={cn('absolute end-1 top-1 grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground before:absolute before:-inset-1 hover:bg-foreground/[0.06] hover:text-foreground', focusRing)}>
                            <X aria-hidden className="size-3.5" />
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="mt-6 min-h-0 scroll-pt-10 overflow-auto rounded-[10px] border border-border/90 [scrollbar-width:thin]">
                <table className="w-full table-fixed border-separate border-spacing-0 text-[14px] leading-5">
                    <thead>
                        <tr className="text-muted-foreground">
                            <th scope="col" className="sticky top-0 z-10 h-10 w-11 border-b border-border/80 bg-[color-mix(in_oklab,var(--muted)_55%,var(--card))] ps-4 pe-3 align-middle">
                                <Checkbox
                                    aria-label="Select every activity on this page"
                                    disabled={!rows.length}
                                    checked={allOnPage ? true : onPage ? 'indeterminate' : false}
                                    onCheckedChange={() => pick(rows.map((a) => a.id), !allOnPage)}
                                    className={box}
                                />
                            </th>
                            <th scope="col" className="sticky top-0 z-10 border-b border-border/80 bg-[color-mix(in_oklab,var(--muted)_55%,var(--card))] pe-4 text-start font-normal">
                                Activity
                            </th>
                            <th scope="col" className="sticky top-0 z-10 w-[263px] border-b border-border/80 bg-[color-mix(in_oklab,var(--muted)_55%,var(--card))] px-4 text-start font-normal max-xl:hidden">
                                Author
                            </th>
                            <th scope="col" className="sticky top-0 z-10 w-[264px] border-b border-border/80 bg-[color-mix(in_oklab,var(--muted)_55%,var(--card))] px-4 text-start font-normal max-xl:hidden">
                                Timestamp
                            </th>
                        </tr>
                    </thead>
                    <tbody className="[&>tr:last-child>td]:border-b-0">
                        {rows.map((a) => {
                            const on = selected.has(a.id)
                            return (
                                <tr key={a.id} data-selected={on || undefined} className="transition-colors duration-150 hover:bg-foreground/[0.015] data-selected:bg-foreground/[0.025]">
                                    <td className="h-10 border-b border-border/70 ps-4 pe-3 align-middle">
                                        <Checkbox aria-label={`Select: ${sentenceOf(a)}`} checked={on} onCheckedChange={() => pick([a.id], !on)} className={box} />
                                    </td>
                                    <td className="border-b border-border/70 py-2.5 pe-4 align-middle xl:py-1.5">
                                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                                            {/* A record's own tab doesn't repeat its name on every row: it reads "Marked as Active". */}
                                            {record ? null : !onOpen ? (
                                                <bdi className="font-medium">{subjectOf(a)}</bdi>
                                            ) : (
                                                <button type="button" onClick={() => onOpen(a)} title={`Open ${subjectOf(a)} in a new tab`} className={cn('-mx-0.5 cursor-pointer rounded-[4px] px-0.5 text-start font-medium decoration-foreground/30 underline-offset-[3px] hover:underline', focusRing)}>
                                                    <bdi>{subjectOf(a)}</bdi>
                                                </button>
                                            )}
                                            <span className="text-muted-foreground">{record ? a.verb[0].toUpperCase() + a.verb.slice(1) : a.verb}</span>
                                            <Change value={a.value} />
                                        </div>
                                        {/* Below 1280px the author and time sit under the sentence, so it never wraps in a squeezed column. */}
                                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-muted-foreground tabular-nums xl:hidden">
                                            <Face id={a.author} />
                                            <span className="truncate text-foreground/80">{AUTHORS[a.author].name}</span>
                                            <span aria-hidden>·</span>
                                            <bdi className="whitespace-nowrap">
                                                {dateOf(a)} <span className="text-foreground/80">{timeOf(a)}</span>
                                            </bdi>
                                        </p>
                                    </td>
                                    <td className="border-b border-border/70 px-4 align-middle max-xl:hidden">
                                        <span className="flex min-w-0 items-center gap-2">
                                            <Face id={a.author} />
                                            <span className="truncate">{AUTHORS[a.author].name}</span>
                                        </span>
                                    </td>
                                    <td className="border-b border-border/70 px-4 align-middle whitespace-nowrap tabular-nums max-xl:hidden">
                                        <bdi>
                                            <span className="text-muted-foreground">{dateOf(a)}</span> {timeOf(a)}
                                        </bdi>
                                    </td>
                                </tr>
                            )
                        })}
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-4 py-14 text-center">
                                    <p className="font-medium">No activities match</p>
                                    <p className="mt-1 text-[13.5px] text-pretty text-muted-foreground">{q ? `Nothing for “${query.trim()}” with these filters.` : 'Nothing happened with these filters.'}</p>
                                    {filtered ? (
                                        <button type="button" onClick={reset} className={cn(outline, 'mt-4 px-3')}>
                                            Clear filters
                                        </button>
                                    ) : null}
                                </td>
                            </tr>
                        ) : null}
                    </tbody>
                </table>
            </div>

            <footer className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-3 select-none">
                <div className="flex min-w-0 flex-1 items-center gap-2 text-[14px] text-muted-foreground tabular-nums max-sm:basis-full">
                    <p role="status" className="truncate">
                        {shown.length ? (
                            <>
                                Viewing{' '}
                                <span className="text-foreground">
                                    {current * size + 1} to {current * size + rows.length}
                                </span>{' '}
                                of {shown.length} activities
                            </>
                        ) : (
                            'No activities'
                        )}
                        {selected.size ? ` · ${selected.size} selected` : ''}
                    </p>
                    {selected.size ? (
                        <button type="button" onClick={() => setSelected(new Set())} className={cn('shrink-0 cursor-pointer rounded-[4px] font-medium text-foreground hover:underline', focusRing)}>
                            Clear
                        </button>
                    ) : null}
                </div>

                <nav aria-label="Pages" className="flex items-center gap-1">
                    <button type="button" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} className={cn(key, 'me-1')}>
                        <ChevronLeft aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    {keys.map((p) => (
                        <button key={p} type="button" aria-label={`Page ${p + 1}`} aria-current={p === current ? 'page' : undefined} onClick={() => setPage(p)} className={key}>
                            {p + 1}
                        </button>
                    ))}
                    <button type="button" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className={cn(key, 'ms-1')}>
                        <ChevronRight aria-hidden className="rtl:-scale-x-100" />
                    </button>
                </nav>

                <div className="flex items-center gap-2.5 text-[14px] text-muted-foreground max-sm:hidden">
                    Items per page
                    <Menu>
                        <MenuTrigger aria-label={`Items per page: ${size}`} className={cn(outline, 'w-14 justify-between ps-3 pe-2.5')}>
                            {size}
                            <ChevronDown aria-hidden className="size-3.5! text-muted-foreground!" />
                        </MenuTrigger>
                        <MenuContent align="end" sideOffset={6} className={cn(popup, 'w-32')}>
                            <MenuRadioGroup value={String(size)} onValueChange={(v: unknown) => refilter(() => setSize(Number(v)))}>
                                {SIZES.map((n) => (
                                    <MenuRadioItem key={n} value={String(n)} closeOnSelect className={cn(menuItem, 'group/item tabular-nums')}>
                                        <span className="flex-1">{n} per page</span>
                                        <Check aria-hidden className="text-foreground! opacity-0 group-aria-checked/item:opacity-100" />
                                    </MenuRadioItem>
                                ))}
                            </MenuRadioGroup>
                        </MenuContent>
                    </Menu>
                </div>
            </footer>
        </section>
    )
}
