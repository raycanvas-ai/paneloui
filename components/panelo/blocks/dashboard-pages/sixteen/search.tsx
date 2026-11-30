'use client'

import { useEffect, useId, useMemo, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from 'react'
import { ArrowRight, CornerDownLeft, Plus, Search, UserPlus } from '@keyline-icons/react'
import { Moon } from '@keyline-icons/react/fill'

import { Dialog, DialogContent, DialogTitle } from '@/components/panelo/ui/dialog'
import { cn } from '@/components/panelo/lib/utils'

import { useWork } from './app'
import { dim } from './dialogs'
import { people, solid, STATUSES } from './data'
import { Face, flipTheme } from './parts'

/* -------------------------------------------------------------------------- */
/*  ⌘K: one field over everything on the page. Issues, people, places and      */
/*  actions, grouped; arrows move, Enter runs, Escape closes. An empty search  */
/*  suggests what's due today; a search with no hits offers to create it.      */
/* -------------------------------------------------------------------------- */

export type Place = { id: string; label: string }

type Option = { id: string; label: string; meta?: string; lead: ReactNode; run: () => void }
type Group = { id: string; label: string; options: Option[] }
type Icon = ComponentType<SVGProps<SVGSVGElement>>

const glyph = (Glyph: Icon) => (
    <span className="grid size-6 place-items-center rounded-md bg-foreground/[0.05] text-muted-foreground ring-1 ring-border/60">
        <Glyph className="size-3.5" aria-hidden />
    </span>
)

/** The query's first match in a label, in the text colour and semibold; the rest stays as it was. */
function Highlight({ text, query }: { text: string; query: string }) {
    const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
    if (at < 0) return <>{text}</>
    return (
        <>
            {text.slice(0, at)}
            <mark className="bg-transparent font-semibold text-foreground">{text.slice(at, at + query.length)}</mark>
            {text.slice(at + query.length)}
        </>
    )
}

/**
 * `onHandOff` (optional) is called instead of `onOpenChange(false)` when an action opens another dialog, so the page can
 * keep its dim up while search leaves and the next dialog comes in.
 */
export function SearchDialog({ open, onOpenChange, onHandOff, places, onPlace, overlayClassName = dim }: { open: boolean; onOpenChange: (open: boolean) => void; onHandOff?: () => void; places: Place[]; onPlace: (id: string) => void; overlayClassName?: string }) {
    const { items, openIssue, newIssue, invite, toast } = useWork()
    const [query, setQuery] = useState('')
    const [active, setActive] = useState(0)
    const input = useRef<HTMLInputElement>(null)
    const next = useRef<(() => void) | null>(null)
    const listId = useId()
    const q = query.trim()

    // A fresh search each time it opens, focus in the field.
    useEffect(() => {
        if (!open) return
        next.current = null
        setQuery('')
        setActive(0)
        requestAnimationFrame(() => input.current?.focus())
    }, [open])

    /**
     * Leave first, then act once search has finished fading out: focus is back on the page before the page changes,
     * and a dialog the action opens comes in after search has gone instead of over it.
     */
    const then = (run: () => void, handOff = false) => () => {
        next.current = run
        if (handOff && onHandOff) onHandOff()
        else onOpenChange(false)
    }

    const groups = useMemo<Group[]>(() => {
        const has = (...text: string[]) => !q || text.join(' ').toLowerCase().includes(q.toLowerCase())
        const issue = (i: (typeof items)[number]): Option => {
            const status = STATUSES.find((s) => s.id === i.status)!
            return {
                id: `issue-${i.id}`,
                label: i.title,
                meta: `${i.id} · ${status.label}`,
                lead: (
                    <span className="grid size-6 place-items-center">
                        <span className="size-2 rounded-full" style={{ background: solid(status.tone) }} />
                    </span>
                ),
                run: then(() => openIssue(i.id)),
            }
        }
        const issues = q ? items.filter((i) => has(i.id, i.title, i.project)).slice(0, 6) : items.filter((i) => i.due === 'Today')
        const team = Object.values(people)
            .filter((p) => p.id !== 'me' && q && has(p.name, p.role))
            .slice(0, 4)
            .map<Option>((p) => ({ id: `person-${p.id}`, label: p.name, meta: p.role, lead: <Face person={p} className="size-6 text-[24px]" />, run: then(() => toast({ message: `${p.short} pinged. It lands in their inbox.` })) }))
        const go = places.filter((p) => has(p.label, 'go to')).map<Option>((p) => ({ id: `place-${p.id}`, label: p.label, meta: 'Go to', lead: glyph(ArrowRight), run: then(() => onPlace(p.id)) }))
        const actions: Option[] = [
            { id: 'act-new', label: 'New issue', meta: 'C', lead: glyph(Plus), run: then(() => newIssue(), true) },
            { id: 'act-invite', label: 'Invite a teammate', lead: glyph(UserPlus), run: then(() => invite(), true) },
            { id: 'act-theme', label: 'Switch light and dark', lead: glyph(Moon), run: then(flipTheme) },
        ].filter((a) => has(a.label))
        // Nothing matched: offer to make it.
        if (q && !issues.length && !team.length && !go.length && !actions.length) {
            return [{ id: 'create', label: 'No matches', options: [{ id: 'act-create', label: `Create issue “${q}”`, lead: glyph(Plus), run: then(() => newIssue(q), true) }] }]
        }
        return [
            { id: 'issues', label: q ? 'Issues' : 'Due today', options: issues.map(issue) },
            { id: 'people', label: 'People', options: team },
            { id: 'actions', label: 'Actions', options: actions },
            { id: 'go', label: 'Go to', options: go },
        ].filter((g) => g.options.length)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q, items, places])

    const flat = groups.flatMap((g) => g.options)
    const current = flat[Math.min(active, flat.length - 1)]
    const optionId = (id: string) => `${listId}-${id}`

    useEffect(() => setActive(0), [q])
    useEffect(() => {
        if (current) document.getElementById(optionId(current.id))?.scrollIntoView({ block: 'nearest' })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [current?.id])

    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
            onOpenChangeComplete={(isOpen) => {
                if (isOpen) return
                const run = next.current
                next.current = null
                run?.()
            }}>
            <DialogContent overlayClassName={overlayClassName} className="inset-x-0 top-[max(1rem,12vh)] bottom-auto mx-auto flex max-w-[min(620px,calc(100%-1.5rem))] flex-col gap-0 overflow-hidden rounded-[14px] bg-popover p-0 shadow-2xl ring-1 ring-foreground/10 transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-[0.98] data-ending-style:duration-150 data-starting-style:-translate-y-1.5 data-starting-style:scale-[0.98] sm:max-w-[620px]">
                <DialogTitle className="sr-only">Search</DialogTitle>
                <div className="flex h-[52px] items-center gap-3 border-b border-border/70 px-4">
                    <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
                    <input
                        ref={input}
                        value={query}
                        onChange={(e) => setQuery(e.currentTarget.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                                e.preventDefault()
                                const step = e.key === 'ArrowDown' ? 1 : -1
                                setActive((i) => (Math.min(i, flat.length - 1) + step + flat.length) % Math.max(1, flat.length))
                            } else if (e.key === 'Enter' && current) {
                                e.preventDefault()
                                current.run()
                            }
                        }}
                        role="combobox"
                        aria-expanded="true"
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={current ? optionId(current.id) : undefined}
                        aria-label="Search issues, people and pages"
                        placeholder="Search issues, people, pages…"
                        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-[15px]"
                    />
                    <kbd className="hidden h-6 items-center rounded-md px-1.5 font-sans text-[11px] text-muted-foreground ring-1 ring-border sm:flex">esc</kbd>
                </div>

                <div id={listId} role="listbox" aria-label="Results" className="max-h-[min(420px,58vh)] overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
                    {groups.map((g) => (
                        <div key={g.id} role="group" aria-labelledby={`${listId}-${g.id}`} className="pb-1.5 last:pb-0">
                            <p id={`${listId}-${g.id}`} className="px-2.5 pt-2 pb-1.5 text-[11.5px] font-medium text-muted-foreground">
                                {g.id === 'create' ? (
                                    <>
                                        Nothing matches “<span className="text-foreground">{q}</span>”
                                    </>
                                ) : (
                                    g.label
                                )}
                            </p>
                            {g.options.map((o) => {
                                const on = o.id === current?.id
                                return (
                                    <div
                                        key={o.id}
                                        id={optionId(o.id)}
                                        role="option"
                                        aria-selected={on}
                                        onPointerMove={() => !on && setActive(flat.indexOf(o))}
                                        onClick={o.run}
                                        className={cn('flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-[13.5px] transition-colors duration-100', on ? 'bg-foreground/[0.06]' : 'text-foreground/90')}>
                                        {o.lead}
                                        <span className="min-w-0 flex-1 truncate">
                                            <Highlight text={o.label} query={q} />
                                        </span>
                                        {o.meta ? <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums">{o.meta}</span> : null}
                                        <CornerDownLeft aria-hidden className={cn('size-3.5 shrink-0 text-muted-foreground transition-opacity duration-100', on ? 'opacity-100' : 'opacity-0')} />
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>

                <div className="flex h-10 items-center gap-4 border-t border-border/70 px-4 text-[11.5px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <kbd className="rounded px-1 font-sans ring-1 ring-border">↑</kbd>
                        <kbd className="rounded px-1 font-sans ring-1 ring-border">↓</kbd>
                        to move
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className="rounded px-1 font-sans ring-1 ring-border">↵</kbd>
                        to open
                    </span>
                    <span className="ms-auto tabular-nums" role="status">
                        {flat.length} {flat.length === 1 ? 'result' : 'results'}
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    )
}
