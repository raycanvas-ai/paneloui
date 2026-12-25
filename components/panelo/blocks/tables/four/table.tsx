'use client'

import { type KeyboardEvent, memo, type MouseEvent, type ReactNode, useState } from 'react'
import { Archive, ArrowDown, Check, ChevronDown, ChevronRight, MoreHorizontal, Plus, UserPlus } from '@keyline-icons/react'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubTrigger, MenuTrigger } from '@ui-sdk/react/menu'

import { Checkbox } from '@/components/panelo/ui/checkbox'
import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { ago, type Deal, firstName, type GroupKey, groupDeals, isQuiet, money, PEOPLE, PERSON_IDS, plural, shortDate, type Sort, type SortKey, STAGES, stageOf, sum, weighted } from './data'
import { Choices, Due, Face, iconButton, insetFocus, Mark, menuItem, menuSeparator, nth, Picker, popup, Ring, StageDot, StageName, stageOptions, STEP_ICON, Touches, SubContent } from './parts'

/* -------------------------------------------------------------------------- */
/*  The deals table. It answers to its own width, never the window's: under    */
/*  1140px the touches go and the owner is a face, under 980px the next step   */
/*  folds under the company, under 640px the stage folds under the value.      */
/*  Nothing scrolls sideways.                                                  */
/* -------------------------------------------------------------------------- */

const WIDE = '@max-[1140px]/main:hidden'
const MID = '@max-[980px]/main:hidden'
const SMALL = '@max-[640px]/main:hidden'

/** A checkbox inked in the text colour. Its hit area is the 40px cell. */
export const box =
    'relative size-4 rounded-[4.5px] before:absolute before:-inset-3 border-foreground/25 shadow-none data-checked:border-foreground data-checked:bg-foreground data-checked:text-background data-indeterminate:border-foreground data-indeterminate:bg-foreground data-indeterminate:text-background dark:bg-transparent [&_svg]:size-3'

type Props = {
    deals: Deal[]
    group: GroupKey
    sort: Sort
    onSort: (key: SortKey) => void
    selected: ReadonlySet<string>
    onSelect: (ids: string[], on: boolean) => void
    compact: boolean
    hot: string | null
    onHot: (id: string | null) => void
    /** Where the header sticks: under the bar of tabs above it. */
    stick: string
    empty: ReactNode
}

export function DealsTable({ deals, group, sort, onSort, selected, onSelect, compact, hot, onHot, stick, empty }: Props) {
    const { openId, openDeal } = useApp()
    const [folded, setFolded] = useState<ReadonlySet<string>>(new Set())
    const picked = deals.filter((d) => selected.has(d.id)).length
    const all = deals.length > 0 && picked === deals.length
    const groups = groupDeals(deals, group)

    const fold = (id: string) =>
        setFolded((s) => {
            const next = new Set(s)
            if (!next.delete(id)) next.add(id)
            return next
        })

    // Up and down walk the companies; an open record follows along.
    const onKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
        const at = (e.target as HTMLElement).closest<HTMLElement>('[data-deal]')
        if (!at || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
        const list = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-deal]')]
        const next = list[list.indexOf(at) + (e.key === 'ArrowDown' ? 1 : -1)]
        if (!next) return
        e.preventDefault()
        next.focus()
        if (openId) openDeal(next.dataset.deal!)
    }

    if (!deals.length) return <>{empty}</>
    const th = cn('sticky z-10 h-9 border-b border-border/80 bg-card text-start text-[12.5px] font-normal text-muted-foreground', stick)
    const head = { sort, onSort }
    return (
        <table onKeyDown={onKeyDown} onPointerLeave={() => onHot(null)} className="w-full table-fixed border-separate border-spacing-0 text-[13.5px] leading-5">
            <thead>
                <tr>
                    <th scope="col" className={cn(th, 'w-12 ps-4 sm:w-[50px] sm:ps-5')}>
                        <Checkbox aria-label="Select every deal in view" checked={all ? true : picked ? 'indeterminate' : false} onCheckedChange={() => onSelect(deals.map((d) => d.id), !all)} className={box} />
                    </th>
                    <SortHead {...head} id="company" className={cn(th, '@min-[980px]/main:w-[238px]')}>
                        Company
                    </SortHead>
                    <th scope="col" className={cn(th, 'w-[128px]', SMALL)}>
                        Stage
                    </th>
                    <th scope="col" className={cn(th, 'w-[104px] @max-[1140px]/main:w-14', SMALL)}>
                        Owner
                    </th>
                    <SortHead {...head} id="value" end className={cn(th, 'w-[104px] pe-6 @max-[640px]/main:w-[100px] @max-[640px]/main:pe-1')}>
                        Value
                    </SortHead>
                    <SortHead {...head} id="win" className={cn(th, 'w-20', SMALL)}>
                        Chance
                    </SortHead>
                    <th scope="col" className={cn(th, 'w-[84px]', WIDE)}>
                        Activity
                    </th>
                    <th scope="col" className={cn(th, 'pe-3', MID)}>
                        Next step
                    </th>
                    <SortHead {...head} id="touched" className={cn(th, 'w-[84px]', MID)}>
                        Last touch
                    </SortHead>
                    <th scope="col" className={cn(th, 'w-12 @max-[640px]/main:w-11')}>
                        <span className="sr-only">Actions</span>
                    </th>
                </tr>
            </thead>
            {groups.map((g) => {
                const shut = folded.has(g.id)
                const on = g.deals.filter((d) => selected.has(d.id)).length
                const line = 'h-9 border-b border-border/60 bg-[color-mix(in_oklab,var(--foreground)_2.5%,var(--card))]'
                return (
                    <tbody key={g.id} className="last:[&>tr:last-child>td]:border-b-0">
                        {/* A group's sums sit under the columns they add up. The cells match the header's, so no column is ever left over. */}
                        {group === 'none' ? null : (
                            <tr>
                                <td className={cn(line, 'ps-4 sm:ps-5')}>
                                    <Checkbox aria-label={`Select ${g.label}`} checked={on === g.deals.length ? true : on ? 'indeterminate' : false} onCheckedChange={() => onSelect(g.deals.map((d) => d.id), on !== g.deals.length)} className={box} />
                                </td>
                                <th scope="rowgroup" className={cn(line, 'text-start font-normal')}>
                                    <button type="button" aria-expanded={!shut} onClick={() => fold(g.id)} className={cn('-ms-1.5 flex h-7 max-w-full cursor-pointer items-center gap-2 rounded-md ps-1 pe-2 font-medium whitespace-nowrap', insetFocus)}>
                                        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none', shut && 'rotate-[calc(var(--dir,1)*-90deg)]')} />
                                        {g.stage ? <StageDot id={g.stage} /> : g.owner ? <Face id={g.owner} className="size-5" /> : null}
                                        <span className="truncate">{g.label}</span>
                                        <span className="font-normal text-muted-foreground tabular-nums">{g.deals.length}</span>
                                    </button>
                                </th>
                                <td className={cn(line, SMALL)} />
                                <td className={cn(line, SMALL)} />
                                <td className={cn(line, 'pe-6 text-end font-medium tabular-nums @max-[640px]/main:pe-1')}>{money(sum(g.deals))}</td>
                                <td className={cn(line, 'text-muted-foreground tabular-nums', SMALL)}>{Math.round((weighted(g.deals) / sum(g.deals)) * 100)}%</td>
                                <td className={cn(line, WIDE)} />
                                <td className={cn(line, MID)} />
                                <td className={cn(line, MID)} />
                                <td className={line} />
                            </tr>
                        )}
                        {shut ? null : g.deals.map((d) => <DealRow key={d.id} deal={d} on={selected.has(d.id)} open={openId === d.id} hot={hot === d.id} compact={compact} onSelect={onSelect} onHot={onHot} />)}
                    </tbody>
                )
            })}
        </table>
    )
}

function SortHead({ id, sort, onSort, end, className, children }: { id: SortKey; sort: Sort; onSort: (key: SortKey) => void; end?: boolean; className?: string; children: ReactNode }) {
    const on = sort.key === id
    return (
        <th scope="col" aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : undefined} className={cn(className, end && 'text-end')}>
            <button type="button" onClick={() => onSort(id)} className={cn('group/sort relative inline-flex h-7 cursor-pointer items-center gap-1 rounded-md whitespace-nowrap transition-colors duration-150 before:absolute before:-inset-x-1.5 before:inset-y-0 hover:text-foreground', on && 'font-medium text-foreground', end && 'flex-row-reverse', insetFocus)}>
                {children}
                <ArrowDown aria-hidden className={cn('size-3.5 transition-[rotate,opacity] duration-200 motion-reduce:transition-none', on ? 'opacity-100' : 'opacity-0 group-hover/sort:opacity-40', on && !sort.desc && 'rotate-180')} />
            </button>
        </th>
    )
}

/* ----------------------------------- Row ---------------------------------- */

type RowProps = { deal: Deal; on: boolean; open: boolean; hot: boolean; compact: boolean; onSelect: Props['onSelect']; onHot: Props['onHot'] }

const DealRow = memo(function DealRow({ deal: d, on, open, hot, compact, onSelect, onHot }: RowProps) {
    const { openDeal, moveTo } = useApp()
    const cell = cn('border-b border-border/60 align-middle', compact ? 'h-10' : 'h-[50px] py-1.5')
    // The whole row opens the deal; its name is the button a keyboard and a screen reader use.
    const onClick = (e: MouseEvent) => {
        if (!(e.target as HTMLElement).closest('button, a, [role=checkbox], [role=menu]')) openDeal(open ? null : d.id)
    }
    return (
        <tr
            data-hot={hot || undefined}
            data-on={on || open || undefined}
            onClick={onClick}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onHot(d.id)}
            className="group/row cursor-default data-hot:bg-foreground/[0.02] data-on:bg-foreground/[0.04]">
            <td className={cn(cell, 'ps-4 sm:ps-5')}>
                <Checkbox aria-label={`Select ${d.company}`} checked={on} onCheckedChange={() => onSelect([d.id], !on)} className={box} />
            </td>
            <td className={cn(cell, 'pe-3')}>
                <div className="flex min-w-0 items-center gap-2.5">
                    <Mark deal={d} className={cn('@max-[360px]/main:hidden', compact && 'size-6 rounded-md')} />
                    <div className="min-w-0 flex-1">
                        <button
                            type="button"
                            data-deal={d.id}
                            aria-expanded={open}
                            onClick={() => openDeal(open ? null : d.id)}
                            className={cn('-mx-0.5 block max-w-full cursor-pointer truncate rounded-[4px] px-0.5 text-start font-medium decoration-foreground/30 underline-offset-[3px] hover:underline', insetFocus)}>
                            <bdi>{d.company}</bdi>
                        </button>
                        {compact ? null : (
                            <>
                                <p className="truncate text-[12px] leading-4 text-muted-foreground @max-[980px]/main:hidden">{about(d)}</p>
                                <p className="flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-muted-foreground @min-[980px]/main:hidden">
                                    <span className="truncate">{d.step?.text ?? 'No next step'}</span>
                                    {d.step ? <Due step={d.step} className={cn('h-[17px]', d.step.due > 0 && '@max-[640px]/main:hidden')} /> : null}
                                </p>
                            </>
                        )}
                    </div>
                </div>
            </td>
            <td className={cn(cell, SMALL)}>
                <Picker
                    label="Stage"
                    triggerLabel={`Stage: ${stageOf(d.stage).label}. Move ${d.company}`}
                    value={d.stage}
                    options={stageOptions(STAGES)}
                    onPick={(s) => moveTo([d.id], s)}
                    className={cn(
                        '-ms-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[13px] whitespace-nowrap text-foreground/85 transition-[background-color,color] duration-150 hover:bg-foreground/[0.06] hover:text-foreground data-open:bg-foreground/[0.06] [&>svg]:size-3.5 [&>svg]:text-muted-foreground [&>svg]:opacity-0 [&>svg]:transition-opacity [&>svg]:duration-150 group-hover/row:[&>svg]:opacity-100 focus-visible:[&>svg]:opacity-100 data-open:[&>svg]:opacity-100 pointer-coarse:[&>svg]:opacity-100',
                        insetFocus
                    )}
                    trigger={
                        <>
                            <StageName id={d.stage} />
                            <ChevronDown aria-hidden />
                        </>
                    }
                />
            </td>
            <td className={cn(cell, SMALL)}>
                <span className="flex min-w-0 items-center gap-2" title={PEOPLE[d.owner].name}>
                    <Face id={d.owner} />
                    <span className="truncate text-foreground/85 @max-[1140px]/main:sr-only">{firstName(d.owner)}</span>
                </span>
            </td>
            <td className={cn(cell, 'pe-6 text-end font-medium tabular-nums @max-[640px]/main:pe-1')}>
                {money(d.value)}
                <span className="flex items-center justify-end gap-1.5 text-[12px] leading-4 font-normal text-muted-foreground @min-[640.02px]/main:hidden">
                    <StageDot id={d.stage} className="size-1.5" />
                    {stageOf(d.stage).label}
                </span>
            </td>
            <td className={cn(cell, SMALL)}>
                <span className="flex items-center gap-2 text-foreground/85 tabular-nums">
                    <Ring win={d.win} stage={d.stage} />
                    {d.win}%
                </span>
            </td>
            <td className={cn(cell, WIDE)}>
                <Touches weeks={d.weeks} />
            </td>
            <td className={cn(cell, 'pe-3', MID)}>
                <NextStep deal={d} />
            </td>
            <td className={cn(cell, 'whitespace-nowrap tabular-nums', isQuiet(d) ? 'text-(--late)' : 'text-muted-foreground', MID)}>{ago(d.touched)}</td>
            <td className={cn(cell, 'pe-2 text-end sm:pe-3')}>
                <RowMenu deal={d} />
            </td>
        </tr>
    )
})

export const about = (d: Deal) => (d.seats ? `${d.industry} · ${plural(d.seats, 'seat')}` : d.industry)

/** What happens next and when, or a way to say so. */
function NextStep({ deal }: { deal: Deal }) {
    const { openDeal } = useApp()
    if (!deal.step)
        return (
            <button type="button" onClick={() => openDeal(deal.id)} className={cn('-ms-1.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-muted-foreground transition-colors duration-150 hover:bg-foreground/[0.06] hover:text-foreground', insetFocus)}>
                <Plus aria-hidden className="size-4" />
                Add a next step
            </button>
        )
    const Glyph = STEP_ICON[deal.step.kind]
    return (
        <span className="flex min-w-0 items-center gap-2">
            <Glyph aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate text-foreground/85">{deal.step.text}</span>
            <Due step={deal.step} />
        </span>
    )
}

export function RowMenu({ deal, className }: { deal: Deal; className?: string }) {
    const { openId, openDeal, assign, archive, finishStep } = useApp()
    return (
        <Menu>
            <MenuTrigger aria-label={`Actions for ${deal.company}`} className={cn(iconButton, 'inline-grid size-7 rounded-md [&_svg]:size-4', insetFocus, className)}>
                <MoreHorizontal aria-hidden />
            </MenuTrigger>
            <MenuContent align="end" sideOffset={4} className={cn(popup, 'w-52 text-start')}>
                {openId === deal.id ? null : (
                    <MenuItem onSelect={() => openDeal(deal.id)} className={menuItem} style={nth(0)}>
                        <ChevronRight aria-hidden className="rtl:-scale-x-100" />
                        Open deal
                    </MenuItem>
                )}
                <MenuItem disabled={!deal.step} onSelect={() => finishStep(deal.id)} className={menuItem} style={nth(1)}>
                    <Check aria-hidden />
                    Finish next step
                </MenuItem>
                <MenuSub>
                    <MenuSubTrigger className={menuItem} style={nth(2)}>
                        <UserPlus aria-hidden />
                        <span className="flex-1">Hand to</span>
                        <ChevronRight aria-hidden className="size-3.5! rtl:-scale-x-100" />
                    </MenuSubTrigger>
                    <SubContent>
                        <Choices label="Owner" value={deal.owner} options={ownerOptions} onPick={(p) => assign([deal.id], p)} />
                    </SubContent>
                </MenuSub>
                <MenuSeparator className={menuSeparator} />
                <MenuItem onSelect={() => archive([deal.id])} className={menuItem} style={nth(3)}>
                    <Archive aria-hidden />
                    Archive
                </MenuItem>
            </MenuContent>
        </Menu>
    )
}

export const ownerOptions = PERSON_IDS.map((p) => ({ id: p, label: PEOPLE[p].name, lead: <Face id={p} className="size-5" /> }))
