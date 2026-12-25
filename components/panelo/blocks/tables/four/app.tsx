'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { type Contact, type Deal, type Entry, firstName, ME, money, type PersonId, plural, slug, type StageId, stageOf, type Step } from './data'

/* -------------------------------------------------------------------------- */
/*  The deals and every way to change them, shared by the table, the strip,    */
/*  the open record and the other pages. Each change writes to the deal's      */
/*  history and can be undone from its toast.                                  */
/* -------------------------------------------------------------------------- */

export type Toast = { id: number; text: string; undo?: () => void }
export type Draft = { company: string; value: number; stage: StageId; owner: PersonId; close: number; step: string }

export type App = {
    deals: Deal[]
    openId: string | null
    openDeal: (id: string | null) => void
    moveTo: (ids: string[], stage: StageId) => void
    assign: (ids: string[], owner: PersonId) => void
    archive: (ids: string[]) => void
    finishStep: (id: string) => void
    addStep: (id: string, step: Step) => void
    addNote: (id: string, note: string) => void
    say: (text: string, undo?: () => void) => void
}

const Context = createContext<App | null>(null)
export const AppProvider = Context.Provider
export const useApp = () => useContext(Context)!

const entry = (e: Omit<Entry, 'id' | 'day' | 'who'>): Entry => ({ ...e, id: `e${Date.now()}${Math.random().toString(36).slice(2, 6)}`, day: 0, who: ME })
/** Something happened today: the deal is touched, this week's dots go up, and its history says what. */
const touch = (d: Deal, e: Entry): Deal => ({ ...d, touched: 0, weeks: d.weeks.map((n, i) => (i === d.weeks.length - 1 ? Math.min(4, n + 1) : n)), log: [e, ...d.log] })

export function useDeals(initial: Deal[]) {
    const [deals, setDeals] = useState(initial)
    const [openId, openDeal] = useState<string | null>(null)
    const [toast, setToast] = useState<Toast | null>(null)
    const latest = useRef(deals)
    useEffect(() => void (latest.current = deals), [deals])

    const say = useCallback((text: string, undo?: () => void) => setToast({ id: Date.now(), text, undo }), [])
    const dismiss = useCallback(() => setToast(null), [])

    const actions = useMemo(() => {
        const find = (ids: string[]) => latest.current.filter((d) => ids.includes(d.id))
        const change = (ids: string[], fn: (d: Deal) => Deal) => setDeals((list) => list.map((d) => (ids.includes(d.id) ? fn(d) : d)))
        /** Put back only the deals a change touched, so anything done since is kept. */
        const restore = (before: Deal[]) => () => setDeals((list) => list.map((d) => before.find((b) => b.id === d.id) ?? d))
        const named = (list: Deal[]) => (list.length === 1 ? list[0].company : plural(list.length, 'deal'))

        return {
            moveTo(ids: string[], stage: StageId) {
                const before = find(ids).filter((d) => d.stage !== stage)
                if (!before.length) return
                const { label, win } = stageOf(stage)
                change(
                    before.map((d) => d.id),
                    (d) => ({ ...touch(d, entry({ kind: 'stage', text: `Moved to ${label}` })), stage, win, since: 0, close: stage === 'won' ? 0 : Math.max(d.close, 14) })
                )
                say(stage === 'won' ? `${named(before)} won, ${money(before.reduce((n, d) => n + d.value, 0))}` : `${named(before)} moved to ${label}`, restore(before))
            },
            assign(ids: string[], owner: PersonId) {
                const before = find(ids).filter((d) => d.owner !== owner)
                if (!before.length) return
                change(
                    before.map((d) => d.id),
                    (d) => ({ ...d, owner, log: [entry({ kind: 'owner', text: `Handed to ${firstName(owner)}` }), ...d.log] })
                )
                say(`${named(before)} handed to ${firstName(owner)}`, restore(before))
            },
            archive(ids: string[]) {
                const before = latest.current
                setDeals((list) => list.filter((d) => !ids.includes(d.id)))
                openDeal((id) => (id && ids.includes(id) ? null : id))
                // Each archived deal goes back to the place it had.
                say(`${named(find(ids))} archived`, () => setDeals((list) => [...before.filter((d) => ids.includes(d.id) || list.some((x) => x.id === d.id)).map((d) => list.find((x) => x.id === d.id) ?? d), ...list.filter((x) => !before.some((d) => d.id === x.id))]))
            },
            finishStep(id: string) {
                const before = find([id])
                if (!before[0]?.step) return
                change([id], (d) => ({ ...touch(d, entry({ kind: 'done', text: `Finished “${d.step!.text}”` })), step: null }))
                say(`Done. ${before[0].company} needs a next step`, restore(before))
            },
            addStep(id: string, step: Step) {
                change([id], (d) => ({ ...d, step }))
            },
            addNote(id: string, note: string) {
                change([id], (d) => touch(d, entry({ kind: 'note', text: 'Left a note', note })))
            },
            create(draft: Draft): string {
                const id = `${slug(draft.company) || 'deal'}-${Date.now().toString(36)}`
                const people: Contact[] = []
                const deal: Deal = {
                    id,
                    company: draft.company,
                    industry: 'New account',
                    seats: 0,
                    territory: 'americas',
                    stage: draft.stage,
                    owner: draft.owner,
                    value: draft.value,
                    win: stageOf(draft.stage).win,
                    close: draft.close,
                    since: 0,
                    touched: 0,
                    weeks: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
                    step: draft.step ? { kind: 'call', text: draft.step, due: 1 } : null,
                    people,
                    mark: null,
                    log: [entry({ kind: 'created', text: 'Added the deal' })],
                }
                setDeals((list) => [deal, ...list])
                say(`${draft.company} added to ${stageOf(draft.stage).label}`, () => {
                    setDeals((list) => list.filter((d) => d.id !== id))
                    openDeal((open) => (open === id ? null : open))
                })
                return id
            },
        }
    }, [say])

    return { deals, openId, openDeal, toast, dismiss, say, ...actions }
}
