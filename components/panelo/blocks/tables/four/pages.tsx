'use client'

import { type ReactNode, useState } from 'react'
import { Check, Plus } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { ago, compact, type Contact, type Deal, emailOf, firstName, isOpen, isQuiet, money, monthsOf, PEOPLE, PERSON_IDS, plural, shortDate, stageOf, sum, territoryOf, type Update, weighted } from './data'
import { Due, Face, focusRing, insetFocus, Mark, outline, StageName, STEP_ICON } from './parts'
import { CopyEmail } from './record'

/* -------------------------------------------------------------------------- */
/*  The other places in the sidebar, each read off the same deals: updates,    */
/*  companies, contacts, tasks (every next step) and the forecast. Every row   */
/*  opens its deal in the same record the table does.                          */
/* -------------------------------------------------------------------------- */

const scroller = '@container/main min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin]'
const MID = '@max-[980px]/main:hidden'
const SMALL = '@max-[640px]/main:hidden'

/** A row's name: the button that opens the deal, drawn over the whole row so all of it can be pressed. */
function RowButton({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
    const { openId, openDeal } = useApp()
    return (
        <button type="button" aria-expanded={openId === id} onClick={() => openDeal(openId === id ? null : id)} className={cn('max-w-full cursor-pointer truncate rounded-[4px] text-start font-medium outline-none before:absolute before:inset-0 focus-visible:before:ring-2 focus-visible:before:ring-ring focus-visible:before:ring-inset', className)}>
            <bdi>{children}</bdi>
        </button>
    )
}
const row = 'relative transition-colors duration-150 hover:bg-foreground/[0.02] has-[[aria-expanded=true]]:bg-foreground/[0.04]'

function Blank({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="grid justify-items-center px-5 py-20 text-center">
            <p className="text-[14px] font-medium">{title}</p>
            <p className="mt-1 max-w-72 text-[13.5px] leading-5 text-pretty text-muted-foreground">{children}</p>
        </div>
    )
}

/* ---------------------------------- Inbox --------------------------------- */

/** Updates as one line each, the unread ones with a dot. The bell shows the same list, narrower. */
export function Updates({ updates, deals, onRead, inset }: { updates: Update[]; deals: Deal[]; onRead: (id: string) => void; inset?: boolean }) {
    const { openDeal, say } = useApp()
    return (
        <ul>
            {updates.map((u) => {
                const deal = deals.find((d) => d.id === u.deal)
                return (
                    <li key={u.id} className={cn(!inset && 'border-b border-border/60')}>
                        <button
                            type="button"
                            onClick={() => {
                                onRead(u.id)
                                if (deal) openDeal(deal.id)
                                else say('That deal is archived')
                            }}
                            className={cn('flex w-full cursor-pointer items-center gap-3 text-start text-[13.5px] leading-5 transition-colors duration-150 hover:bg-foreground/[0.03]', insetFocus, inset ? 'rounded-lg px-2 py-2' : 'min-h-[52px] px-4 py-2 sm:px-5')}>
                            <Face name={u.who} className="size-7 text-[10px]" />
                            <span className="min-w-0 flex-1">
                                <span className="block text-pretty">
                                    <span className="font-medium">{u.who}</span> <span className="text-foreground/75">{u.text}</span>
                                </span>
                                <span className="block truncate text-[12.5px] leading-[18px] text-muted-foreground tabular-nums">
                                    {deal?.company ?? 'Archived deal'} · {u.day === 0 ? u.when : `${shortDate(u.day)}, ${u.when}`}
                                </span>
                            </span>
                            <span className={cn('size-1.5 shrink-0 rounded-full bg-foreground transition-opacity duration-200', !u.unread && 'opacity-0')}>{u.unread ? <span className="sr-only">Unread</span> : null}</span>
                        </button>
                    </li>
                )
            })}
        </ul>
    )
}

export function InboxPage({ updates, deals, onRead, onReadAll }: { updates: Update[]; deals: Deal[]; onRead: (id: string) => void; onReadAll: () => void }) {
    const unread = updates.filter((u) => u.unread).length
    return (
        <div className={scroller}>
            <div className="flex h-14 items-center justify-between gap-4 border-b border-border/80 px-4 sm:px-5">
                <p role="status" className="text-[13.5px] text-muted-foreground tabular-nums">
                    {unread ? `${unread} unread` : 'You’re all caught up'}
                </p>
                <button type="button" onClick={onReadAll} disabled={!unread} className={outline}>
                    <Check aria-hidden />
                    Mark all read
                </button>
            </div>
            <Updates updates={updates} deals={deals} onRead={onRead} />
        </div>
    )
}

/* --------------------------- Companies and contacts ----------------------- */

type Column<T> = { name: string; width?: string; hide?: string; end?: boolean; cell: (row: T) => ReactNode }

function List<T>({ rows, id, columns, label }: { rows: T[]; id: (row: T) => string; columns: Column<T>[]; label: string }) {
    if (!rows.length)
        return (
            <div className={scroller}>
                <Blank title={`No ${label.toLowerCase()} here`}>They show up as soon as this territory has a deal.</Blank>
            </div>
        )
    return (
        <div className={scroller}>
            <table aria-label={label} className="w-full table-fixed border-separate border-spacing-0 text-[13.5px] leading-5">
                <thead>
                    <tr>
                        {columns.map((c) => (
                            <th key={c.name} scope="col" className={cn('sticky top-0 z-10 h-10 border-b border-border/80 bg-card pe-4 text-start text-[12.5px] font-normal text-muted-foreground first:ps-4 last:pe-4 sm:first:ps-5 sm:last:pe-5', c.width, c.hide, c.end && 'pe-6 text-end')}>
                                {c.name}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={id(r)} className={row}>
                            {columns.map((c) => (
                                <td key={c.name} className={cn('h-[50px] border-b border-border/60 pe-4 first:ps-4 last:pe-4 sm:first:ps-5 sm:last:pe-5', c.hide, c.end && 'pe-6 text-end tabular-nums')}>
                                    {c.cell(r)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

const touched = (d: Deal) => <span className={cn('tabular-nums', isQuiet(d) ? 'text-(--late)' : 'text-muted-foreground')}>{ago(d.touched)}</span>

export function CompaniesPage({ deals }: { deals: Deal[] }) {
    const columns: Column<Deal>[] = [
        {
            name: 'Company',
            cell: (d) => (
                <span className="flex min-w-0 items-center gap-2.5">
                    <Mark deal={d} />
                    <span className="min-w-0 flex-1">
                        <RowButton id={d.id} className="block">
                            {d.company}
                        </RowButton>
                        <span className="block truncate text-[12px] leading-4 text-muted-foreground">{d.industry}</span>
                    </span>
                </span>
            ),
        },
        { name: 'Territory', width: 'w-[120px]', hide: SMALL, cell: (d) => territoryOf(d.territory).label },
        { name: 'Seats', width: 'w-[96px]', hide: SMALL, end: true, cell: (d) => d.seats || '–' },
        { name: 'Deal', width: 'w-[150px]', hide: SMALL, cell: (d) => <span className="flex items-center gap-2"><StageName id={d.stage} /></span> },
        { name: 'Value', width: 'w-[112px]', end: true, cell: (d) => <span className="font-medium">{money(d.value)}</span> },
        { name: 'Owner', width: 'w-[120px]', hide: MID, cell: (d) => <span className="flex items-center gap-2"><Face id={d.owner} />{firstName(d.owner)}</span> },
        { name: 'Last touch', width: 'w-[110px]', hide: MID, cell: touched },
    ]
    return <List label="Companies" rows={[...deals].sort((a, b) => a.company.localeCompare(b.company))} id={(d) => d.id} columns={columns} />
}

export function ContactsPage({ deals }: { deals: Deal[] }) {
    type Row = Contact & { deal: Deal }
    const rows: Row[] = deals.flatMap((deal) => deal.people.map((c) => ({ ...c, deal }))).sort((a, b) => a.name.localeCompare(b.name))
    const columns: Column<Row>[] = [
        {
            name: 'Name',
            cell: (c) => (
                <span className="flex min-w-0 items-center gap-2.5">
                    <Face name={c.name.replace(/^Dr\. /, '')} className="size-7 text-[10px]" />
                    <span className="min-w-0 flex-1">
                        <RowButton id={c.deal.id} className="block">
                            {c.name}
                        </RowButton>
                        <span className="block truncate text-[12px] leading-4 text-muted-foreground">
                            {c.title}
                            <span className="@min-[640.02px]/main:hidden"> · {c.deal.company}</span>
                        </span>
                    </span>
                </span>
            ),
        },
        { name: 'Company', width: 'w-[30%]', hide: SMALL, cell: (c) => <span className="flex min-w-0 items-center gap-2"><Mark deal={c.deal} className="size-6 rounded-md" /><span className="truncate">{c.deal.company}</span></span> },
        { name: 'Owner', width: 'w-[120px]', hide: MID, cell: (c) => <span className="flex items-center gap-2"><Face id={c.deal.owner} />{firstName(c.deal.owner)}</span> },
        { name: 'Last touch', width: 'w-[110px]', hide: SMALL, cell: (c) => touched(c.deal) },
        { name: 'Email', width: 'w-[72px]', cell: (c) => <span className="relative z-10 -ms-1.5 inline-block"><CopyEmail email={emailOf(c.deal, c)} name={c.name} /></span> },
    ]
    return <List label="Contacts" rows={rows} id={(c) => `${c.deal.id}-${c.name}`} columns={columns} />
}

/* ---------------------------------- Tasks --------------------------------- */

export function TasksPage({ deals }: { deals: Deal[] }) {
    const { finishStep } = useApp()
    const due = deals.filter((d) => d.step).sort((a, b) => a.step!.due - b.step!.due)
    const groups = [
        { name: 'Overdue', deals: due.filter((d) => d.step!.due < 0) },
        { name: 'Today', deals: due.filter((d) => d.step!.due === 0) },
        { name: 'This week', deals: due.filter((d) => d.step!.due > 0 && d.step!.due < 7) },
        { name: 'Later', deals: due.filter((d) => d.step!.due >= 7) },
        { name: 'Needs a next step', deals: deals.filter((d) => !d.step && isOpen(d)) },
    ].filter((g) => g.deals.length)
    if (!groups.length)
        return (
            <div className={scroller}>
                <Blank title="Nothing to do">Give a deal a next step and it lands here on its day.</Blank>
            </div>
        )
    return (
        <div className={scroller}>
            {groups.map((g) => (
                <section key={g.name} aria-label={g.name}>
                    <h2 className={cn('sticky top-0 z-10 flex h-10 items-center gap-2 border-b border-border/70 bg-card px-4 text-[13px] font-medium sm:px-5', g.name === 'Overdue' && 'text-(--late)')}>
                        {g.name}
                        <span className="font-normal text-muted-foreground tabular-nums">{g.deals.length}</span>
                    </h2>
                    <ul>
                        {g.deals.map((d) => {
                            const Glyph = d.step ? STEP_ICON[d.step.kind] : Plus
                            return (
                                <li key={d.id} className={cn(row, 'flex h-[50px] items-center gap-3 border-b border-border/60 px-4 text-[13.5px] sm:px-5')}>
                                    {d.step ? (
                                        <button type="button" aria-label={`Finish “${d.step.text}”`} onClick={() => finishStep(d.id)} className={cn('group/check relative z-10 grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_28%,transparent)] transition-[background-color,box-shadow,scale] duration-150 before:absolute before:-inset-2.5 hover:bg-foreground hover:shadow-none active:scale-90 motion-reduce:transition-none', focusRing)}>
                                            <Check aria-hidden strokeWidth={2.25} className="size-3 text-background opacity-0 transition-opacity duration-150 group-hover/check:opacity-100" />
                                        </button>
                                    ) : null}
                                    <Glyph aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                                    <span className="flex min-w-0 flex-1 items-baseline gap-x-2 max-sm:flex-col max-sm:items-stretch">
                                        <RowButton id={d.id}>{d.step?.text ?? 'Add a next step'}</RowButton>
                                        <span className="truncate text-muted-foreground max-sm:text-[12px] max-sm:leading-4">{d.company}</span>
                                    </span>
                                    {d.step ? <Due step={d.step} /> : null}
                                    <span title={PEOPLE[d.owner].name}>
                                        <Face id={d.owner} />
                                        <span className="sr-only">{PEOPLE[d.owner].name}</span>
                                    </span>
                                </li>
                            )
                        })}
                    </ul>
                </section>
            ))}
        </div>
    )
}

/* -------------------------------- Forecast -------------------------------- */

/** Money by the month it should land: the column is everything, the solid part is what's won or likely, as in the strip. */
export function ForecastPage({ deals }: { deals: Deal[] }) {
    const months = monthsOf(deals)
    const [over, setOver] = useState<string | null>(null)
    const top = Math.max(...months.map((m) => sum(m.deals)), 1)
    const scale = [1_000_000, 750_000, 500_000, 400_000, 300_000, 200_000, 100_000, 50_000].filter((n) => n >= top).pop() ?? top
    const now = months.find((m) => m.id === over)
    const list = now?.deals ?? deals
    const won = (ds: Deal[]) => sum(ds.filter((d) => !isOpen(d)))
    const people = PERSON_IDS.map((id) => ({ id, deals: deals.filter((d) => d.owner === id) })).filter((p) => p.deals.length)
    if (!months.length)
        return (
            <div className={scroller}>
                <Blank title="Nothing to forecast">A deal shows up here in the month it should close.</Blank>
            </div>
        )
    return (
        <div className={scroller}>
            <section aria-label="By month" className="px-4 pt-5 pb-6 sm:px-5">
                <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.02em] tabular-nums">
                    {compact(weighted(list))} <span className="text-muted-foreground">{now ? `in ${now.long}` : 'won or likely'}</span>
                </h2>
                <p className="mt-0.5 text-[13.5px] leading-5 text-muted-foreground tabular-nums">
                    {compact(won(list))} won, {compact(sum(list))} if every deal lands
                </p>
                <div className="mt-6 grid grid-cols-[40px_minmax(0,1fr)] text-[12px] text-muted-foreground tabular-nums">
                    <div aria-hidden className="relative h-56">
                        {[1, 0.5, 0].map((f) => (
                            <span key={f} className="absolute start-0 -translate-y-1/2" style={{ top: `${(1 - f) * 100}%` }}>
                                {f ? compact(scale * f) : '$0'}
                            </span>
                        ))}
                    </div>
                    <div className="relative h-56" onPointerLeave={() => setOver(null)}>
                        {[1, 0.5, 0].map((f) => (
                            <span key={f} aria-hidden className={cn('absolute inset-x-0 border-t', f ? 'border-dashed border-border' : 'border-border')} style={{ top: `${(1 - f) * 100}%` }} />
                        ))}
                        <div className="absolute inset-0 flex items-stretch">
                            {months.map((m, i) => {
                                const all = sum(m.deals)
                                const w = won(m.deals)
                                const part = (n: number) => `${(n / all) * 100}%`
                                return (
                                    <button
                                        key={m.id}
                                        type="button"
                                        aria-label={`${m.long}: ${money(weighted(m.deals))} won or likely of ${money(all)}, ${plural(m.deals.length, 'deal')}`}
                                        onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(m.id)}
                                        onFocus={() => setOver(m.id)}
                                        onBlur={() => setOver(null)}
                                        onClick={() => setOver(m.id)}
                                        className={cn('flex min-w-0 flex-1 items-end justify-center rounded-t-lg transition-opacity duration-150', insetFocus, over && over !== m.id && 'opacity-40')}>
                                        <span className="relative w-3/5 max-w-20 origin-bottom overflow-hidden rounded-t-md bg-foreground/[0.1] transition-[scale] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:scale-y-0" style={{ height: `${(all / scale) * 100}%`, transitionDelay: `${i * 40}ms` }}>
                                            <span className="absolute inset-x-0 bottom-0 bg-foreground/80" style={{ height: part(weighted(m.deals)) }} />
                                            <span className="absolute inset-x-0 bottom-0 bg-(--st-won)" style={{ height: part(w) }} />
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                    <span />
                    <div aria-hidden className="mt-2 flex">
                        {months.map((m) => (
                            <span key={m.id} className={cn('flex-1 text-center', over === m.id && 'font-medium text-foreground')}>
                                {m.short}
                            </span>
                        ))}
                    </div>
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-muted-foreground">
                    {[
                        ['bg-(--st-won)', 'Won'],
                        ['bg-foreground/80', 'Likely'],
                        ['bg-foreground/[0.14]', 'The rest'],
                    ].map(([fill, name]) => (
                        <li key={name} className="flex items-center gap-1.5">
                            <span aria-hidden className={cn('size-2 rounded-[2.5px]', fill)} />
                            {name}
                        </li>
                    ))}
                </ul>
            </section>

            <table aria-label="By person" className="w-full table-fixed border-separate border-spacing-0 border-t border-border/80 text-[13.5px]">
                <thead>
                    <tr className="[&>th]:h-10 [&>th]:border-b [&>th]:border-border/80 [&>th]:text-[12.5px] [&>th]:font-normal [&>th]:text-muted-foreground">
                        <th scope="col" className="ps-4 text-start sm:ps-5">
                            Person
                        </th>
                        <th scope="col" className={cn('w-20 text-end', SMALL)}>
                            Deals
                        </th>
                        <th scope="col" className="w-[22%] text-end">
                            Won
                        </th>
                        <th scope="col" className="w-[22%] text-end">
                            Likely
                        </th>
                        <th scope="col" className="w-[24%] pe-4 text-end sm:pe-5">
                            Open
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {people.map((p) => {
                        const open = p.deals.filter(isOpen)
                        return (
                            <tr key={p.id} className="[&>td]:h-11 [&>td]:border-b [&>td]:border-border/60 [&>td]:tabular-nums">
                                <td className="ps-4 sm:ps-5">
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <Face id={p.id} />
                                        <span className="truncate">{PEOPLE[p.id].name}</span>
                                    </span>
                                </td>
                                <td className={cn('text-end text-muted-foreground', SMALL)}>{p.deals.length}</td>
                                <td className="text-end text-muted-foreground">{compact(won(p.deals))}</td>
                                <td className="text-end font-medium">{compact(weighted(open))}</td>
                                <td className="pe-4 text-end text-muted-foreground sm:pe-5">{compact(sum(open))}</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
