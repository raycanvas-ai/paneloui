'use client'

import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'
import { CornerDownLeft, Search } from '@keyline-icons/react'

import { Dialog, DialogContent, DialogTitle } from '@/components/panelo/ui/dialog'
import { cn } from '@/components/panelo/lib/utils'

import type { Draft } from './app'
import { compact, type Deal, fromIso, isoDate, ME, PEOPLE, type PersonId, PERSON_IDS, type StageId, STAGES, stageOf } from './data'
import { Face, Kbd, Mark, outline, primary, StageDot } from './parts'

/* -------------------------------------------------------------------------- */
/*  New deal, and ⌘K over every deal, contact, page and action.                */
/* -------------------------------------------------------------------------- */

/** The page draws one dim for both, so handing search over to the form never flashes the page through. */
export const clear = 'bg-transparent supports-backdrop-filter:backdrop-blur-none transition-none'
const shell = 'gap-0 rounded-2xl p-0 shadow-2xl transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-[0.98] data-ending-style:duration-150 data-starting-style:scale-[0.97] motion-reduce:transition-none'

/* -------------------------------- New deal -------------------------------- */

const field = 'h-9 w-full rounded-lg bg-transparent px-2.5 text-base text-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-muted-foreground/80 focus:ring-2 focus:ring-ring aria-invalid:ring-(--late) sm:text-[13.5px]'
const label = 'mb-1.5 block text-[13px] font-medium'

/** Radio pills over native radios, so arrow keys and Tab work as in any radio group. */
function Pills<T extends string>({ legend, value, options, onChange }: { legend: string; value: T; options: { id: T; label: string; lead: ReactNode }[]; onChange: (v: T) => void }) {
    const name = useId()
    return (
        <fieldset>
            <legend className={label}>{legend}</legend>
            <div className="flex flex-wrap gap-1.5">
                {options.map((o) => (
                    <label key={o.id} className="relative">
                        <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
                        <span className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-muted-foreground ring-1 ring-border transition-[background-color,color,box-shadow] duration-150 peer-checked:bg-foreground/[0.05] peer-checked:text-foreground peer-checked:ring-foreground/45 peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground">
                            {o.lead}
                            {o.label}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

export function NewDealDialog({ open, initial, onOpenChange, onCreate }: { open: boolean; initial: string; onOpenChange: (open: boolean) => void; onCreate: (draft: Draft) => void }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent overlayClassName={clear} className={cn(shell, 'max-w-[min(480px,calc(100%-1.5rem))] sm:max-w-[480px]')}>
                <NewDealForm initial={initial} onCancel={() => onOpenChange(false)} onCreate={onCreate} />
            </DialogContent>
        </Dialog>
    )
}

/** Mounted with the dialog, so every open starts blank. */
function NewDealForm({ initial, onCancel, onCreate }: { initial: string; onCancel: () => void; onCreate: (draft: Draft) => void }) {
    const [company, setCompany] = useState(initial)
    const [value, setValue] = useState('')
    const [stage, setStage] = useState<StageId>('lead')
    const [owner, setOwner] = useState<PersonId>(ME)
    const [close, setClose] = useState(isoDate(45))
    const [step, setStep] = useState('')
    const [tried, setTried] = useState(false)
    const id = useId()
    const first = useRef<HTMLInputElement>(null)
    const second = useRef<HTMLInputElement>(null)
    useEffect(() => {
        const frame = requestAnimationFrame(() => (initial ? second : first).current?.focus())
        return () => cancelAnimationFrame(frame)
    }, [initial])

    const amount = Number(value.replace(/[^\d]/g, ''))
    const noCompany = tried && !company.trim()
    const noValue = tried && !amount
    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault()
                setTried(true)
                if (!company.trim()) return first.current?.focus()
                if (!amount) return second.current?.focus()
                onCreate({ company: company.trim(), value: amount, stage, owner, close: close ? fromIso(close) : 45, step: step.trim() })
            }}>
            <DialogTitle className="px-5 pt-5 text-[16px] leading-5 font-semibold tracking-[-0.01em]">New deal</DialogTitle>
            <div className="grid grid-cols-1 gap-x-3 gap-y-4 px-5 pt-4 pb-5 sm:grid-cols-[minmax(0,1fr)_150px]">
                <div>
                    <label htmlFor={`${id}-company`} className={label}>
                        Company
                    </label>
                    <input ref={first} id={`${id}-company`} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="off" maxLength={60} aria-invalid={noCompany} aria-describedby={noCompany ? `${id}-company-error` : undefined} className={field} />
                    {noCompany ? (
                        <p id={`${id}-company-error`} className="mt-1 text-[12.5px] text-(--late)">
                            Name the company first.
                        </p>
                    ) : null}
                </div>
                <div>
                    <label htmlFor={`${id}-value`} className={label}>
                        Value
                    </label>
                    <div className="relative">
                        <span aria-hidden className="pointer-events-none absolute start-2.5 top-2 text-[13.5px] leading-5 text-muted-foreground">
                            $
                        </span>
                        {/* Commas go in as you type. */}
                        <input
                            ref={second}
                            id={`${id}-value`}
                            value={amount ? amount.toLocaleString('en-US') : value.replace(/[^\d]/g, '')}
                            onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, '').slice(0, 9))}
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="0"
                            aria-invalid={noValue}
                            aria-describedby={noValue ? `${id}-value-error` : undefined}
                            className={cn(field, 'ps-6 tabular-nums')}
                        />
                    </div>
                    {noValue ? (
                        <p id={`${id}-value-error`} className="mt-1 text-[12.5px] text-(--late)">
                            Add what it’s worth.
                        </p>
                    ) : null}
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2">
                    <Pills legend="Stage" value={stage} onChange={setStage} options={STAGES.filter((s) => s.id !== 'won').map((s) => ({ id: s.id, label: s.label, lead: <StageDot id={s.id} /> }))} />
                    <Pills legend="Owner" value={owner} onChange={setOwner} options={PERSON_IDS.map((p) => ({ id: p, label: PEOPLE[p].name.split(' ')[0], lead: <Face id={p} className="-ms-1 size-5" /> }))} />
                </div>
                <div>
                    <label htmlFor={`${id}-step`} className={label}>
                        Next step <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <input id={`${id}-step`} value={step} onChange={(e) => setStep(e.target.value)} autoComplete="off" maxLength={60} placeholder="First call" className={field} />
                </div>
                <div>
                    <label htmlFor={`${id}-close`} className={label}>
                        Expected close
                    </label>
                    <input id={`${id}-close`} type="date" min={isoDate(0)} value={close} onChange={(e) => setClose(e.target.value)} className={cn(field, 'tabular-nums')} />
                </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border/70 px-5 py-3">
                <button type="button" onClick={onCancel} className={cn(outline, 'px-3')}>
                    Cancel
                </button>
                <button type="submit" className={cn(primary, 'px-3')}>
                    Add deal
                </button>
            </div>
        </form>
    )
}

/* --------------------------------- Search --------------------------------- */

/** `form` marks a choice that opens the new-deal form, so the page keeps its dim up in between. */
export type Command = { id: string; label: string; meta?: string; lead: ReactNode; form?: boolean; run: () => void }
type Hit = Command & { group: string }

type SearchProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    deals: Deal[]
    pages: Command[]
    actions: Command[]
    onDeal: (id: string) => void
    onNew: (name: string) => void
    onHandOver: () => void
}

/** Escape and a press outside close it. A choice runs once it has faded, so the next thing never opens over it. */
export function SearchDialog({ open, onOpenChange, onHandOver, ...rest }: SearchProps) {
    const next = useRef<(() => void) | null>(null)
    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
            onOpenChangeComplete={(isOpen: boolean) => {
                if (isOpen) return
                const run = next.current
                next.current = null
                run?.()
            }}>
            <DialogContent overlayClassName={clear} className={cn(shell, 'inset-x-0 top-[max(1rem,12vh)] bottom-auto mx-auto flex max-w-[min(580px,calc(100%-1.5rem))] flex-col overflow-hidden sm:max-w-[580px]')}>
                <DialogTitle className="sr-only">Search</DialogTitle>
                <SearchList
                    {...rest}
                    onRun={(hit) => {
                        next.current = hit.run
                        if (hit.form) onHandOver()
                        onOpenChange(false)
                    }}
                />
            </DialogContent>
        </Dialog>
    )
}

function SearchList({ deals, pages, actions, onDeal, onNew, onRun }: Omit<SearchProps, 'open' | 'onOpenChange' | 'onHandOver'> & { onRun: (hit: Command) => void }) {
    const [query, setQuery] = useState('')
    const [active, setActive] = useState(0)
    const list = useId()
    const input = useRef<HTMLInputElement>(null)
    useEffect(() => {
        const frame = requestAnimationFrame(() => input.current?.focus())
        return () => cancelAnimationFrame(frame)
    }, [])

    const q = query.trim().toLowerCase()
    const hits = useMemo<Hit[]>(() => {
        const has = (...text: string[]) => !q || text.join(' ').toLowerCase().includes(q)
        const deal = (d: Deal): Hit => ({ id: `deal-${d.id}`, group: q ? 'Deals' : 'Due today', label: d.company, meta: q ? `${stageOf(d.stage).label} · ${compact(d.value)}` : d.step?.text, lead: <Mark deal={d} className="size-6 rounded-md" />, run: () => onDeal(d.id) })
        const found = q ? deals.filter((d) => has(d.company, d.industry, PEOPLE[d.owner].name)).slice(0, 6) : deals.filter((d) => d.step?.due === 0)
        const people = q ? deals.flatMap((d) => d.people.filter((c) => has(c.name, c.title)).map<Hit>((c) => ({ id: `contact-${d.id}-${c.name}`, group: 'Contacts', label: c.name, meta: `${c.title}, ${d.company}`, lead: <Face name={c.name.replace(/^Dr\. /, '')} className="size-6" />, run: () => onDeal(d.id) }))).slice(0, 4) : []
        const rest = [...actions.filter((a) => has(a.label)).map((a) => ({ ...a, group: 'Actions' })), ...pages.filter((p) => has(p.label)).map((p) => ({ ...p, group: 'Go to' }))]
        const all = [...found.map(deal), ...people, ...rest]
        return all.length ? all : [{ id: 'new', group: 'No matches', label: `Add “${query.trim()}” as a deal`, lead: <Mark deal={{ mark: null, company: query.trim() }} className="size-6 rounded-md" />, form: true, run: () => onNew(query.trim()) }]
    }, [q, query, deals, pages, actions, onDeal, onNew])

    const at = Math.min(active, hits.length - 1)
    const option = (i: number) => `${list}-${i}`
    const groups = [...new Set(hits.map((h) => h.group))]
    const move = (to: number) => {
        const i = (to + hits.length) % hits.length
        setActive(i)
        document.getElementById(option(i))?.scrollIntoView({ block: 'nearest' })
    }
    return (
        <>
            <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-border/70 px-4">
                <Search aria-hidden className="size-[18px] shrink-0 text-muted-foreground" />
                <input
                    ref={input}
                    value={query}
                    onChange={(e) => (setQuery(e.target.value), setActive(0))}
                    onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing) return
                        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                            e.preventDefault()
                            move(at + (e.key === 'ArrowDown' ? 1 : -1))
                        } else if (e.key === 'Enter') {
                            e.preventDefault()
                            onRun(hits[at])
                        }
                    }}
                    role="combobox"
                    aria-expanded="true"
                    aria-controls={list}
                    aria-autocomplete="list"
                    aria-activedescendant={option(at)}
                    aria-label="Search deals, contacts and pages"
                    placeholder="Search deals, contacts, pages…"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-[15px]"
                />
                <Kbd className="max-sm:hidden">esc</Kbd>
            </div>
            <div id={list} role="listbox" aria-label="Results" className="max-h-[min(400px,56vh)] scroll-py-2 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
                {groups.map((g) => (
                    <div key={g} role="group" aria-label={g} className="pb-1.5 last:pb-0">
                        <p aria-hidden className="px-2 pt-1.5 pb-1 text-[12px] leading-4 text-muted-foreground">
                            {g}
                        </p>
                        {hits.map((h, i) =>
                            h.group !== g ? null : (
                                <div key={h.id} id={option(i)} role="option" aria-selected={i === at} onPointerMove={() => i !== at && setActive(i)} onClick={() => onRun(h)} className={cn('flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2 text-[13.5px]', i === at && 'bg-foreground/[0.06]')}>
                                    {h.lead}
                                    <span className="min-w-0 truncate">{h.label}</span>
                                    {h.meta ? <span className="ms-auto min-w-0 shrink truncate text-[12.5px] text-muted-foreground tabular-nums">{h.meta}</span> : null}
                                    <CornerDownLeft aria-hidden className={cn('size-3.5 shrink-0 text-muted-foreground', !h.meta && 'ms-auto', i !== at && 'opacity-0')} />
                                </div>
                            )
                        )}
                    </div>
                ))}
            </div>
        </>
    )
}
