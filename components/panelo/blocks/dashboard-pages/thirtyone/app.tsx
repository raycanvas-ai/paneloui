'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { type Call, entry, EVERY, firstName, ME, money, near, daysOf, NOTE, paymentsOf, PRODUCERS, type ProducerId, plural, priceOf, type StageId, stageAt, stageOf, type Stop, type Task, FILMS, type Film } from './data'

/* -------------------------------------------------------------------------- */
/*  The films and everything you can do to one. Whatever you'd regret has an    */
/*  Undo that puts back just that film, whatever else has happened since.       */
/* -------------------------------------------------------------------------- */

export type Toast = { id: number; text: string; undo?: () => void }
export type Draft = { title: string; logline: string; start: number; days: number; crew: number; name: string; email: string }

export const liveBudget = (t: Film) => t.budgets.find((p) => p.state !== 'replaced') ?? null
/** The schedule has moved on since the budget went out. */
export const isStale = (t: Film) => t.stage === 'budget' && !!liveBudget(t) && (liveBudget(t)!.total !== priceOf(t.stops) || liveBudget(t)!.days !== daysOf(t.stops))

const withBudget = (t: Film): Film => {
    const days = daysOf(t.stops)
    const id = `B-${t.ref}${t.budgets.length ? `-${t.budgets.length + 1}` : ''}`
    return {
        ...t,
        budgets: [{ id, sent: 0, days, total: priceOf(t.stops), opened: 0, state: 'sent' }, ...t.budgets.map((p) => ({ ...p, state: 'replaced' as const }))],
        log: [entry('budget', t.budgets.length ? 'New budget sent' : 'Budget sent', `${plural(days, 'day')} for ${money(priceOf(t.stops))}, by email.`), ...t.log],
    }
}

export function useFilms(initial: Film[] = FILMS) {
    const [films, setFilms] = useState(initial)
    const [toast, setToast] = useState<Toast | null>(null)
    const latest = useRef(films)
    useEffect(() => void (latest.current = films), [films])

    const say = useCallback((text: string, undo?: () => void) => setToast({ id: Date.now() + Math.random(), text, undo }), [])
    const dismiss = useCallback(() => setToast(null), [])

    const actions = useMemo(() => {
        const find = (id: string) => latest.current.find((t) => t.id === id)!
        const change = (id: string, text: string | null, fn: (t: Film) => Film) => {
            const before = find(id)
            setFilms((list) => list.map((t) => (t.id === id ? fn(t) : t)))
            if (text) say(text, () => setFilms((list) => list.map((t) => (t.id === id ? before : t))))
        }
        /** Undo for a film that changed place: back in the row it had. */
        const putBack = (t: Film) => {
            const at = latest.current.findIndex((x) => x.id === t.id)
            return () => setFilms((list) => list.filter((x) => x.id !== t.id).toSpliced(at, 0, t))
        }
        return {
            /** Moving on does what the stage says: a budget goes out, a first payment comes in. */
            moveTo(id: string, stage: StageId) {
                const t = find(id)
                if (t.stage === stage) return
                const undo = putBack(t)
                setFilms((list) => {
                    let next: Film = { ...t, stage, since: 0, log: [entry('stage', `${stageOf(t.stage).label} → ${stageOf(stage).label}`, `${firstName(PRODUCERS[ME].name)} moved it.`), ...t.log] }
                    if (stage === 'budget' && (!liveBudget(t) || isStale({ ...t, stage }))) next = withBudget(next)
                    if (stageAt(stage) >= stageAt('greenlit')) next = { ...next, paid: Math.max(1, t.paid), budgets: next.budgets.map((p) => (p.state === 'sent' ? { ...p, state: 'accepted' } : p)) }
                    // The latest arrival sits at the top of its column.
                    return [next, ...list.filter((x) => x.id !== id)]
                })
                say(`${t.title} moved to ${stageOf(stage).label}`, undo)
            },
            /** The schedule after a drag or a menu: new days, new permits, same places. */
            setStops: (id: string, stops: Stop[], text: string) => change(id, text, (t) => ({ ...t, stops, log: [entry('schedule', text, `${plural(daysOf(stops), 'day')} for ${money(priceOf(stops))}.`), ...t.log] })),
            assign: (id: string, producer: ProducerId) => change(id, `${find(id).title} handed to ${firstName(PRODUCERS[producer].name)}`, (t) => ({ ...t, producer })),
            setEvery: (id: string, every: number) => change(id, every ? `Updates go out ${EVERY.find((e) => e.id === String(every))!.label.toLowerCase()}` : 'Updates are off', (t) => ({ ...t, every, mailed: 0 })),
            sendMail(id: string) {
                const text = NOTE[find(id).stage]
                change(id, `Sent “${text}”`, (t) => ({ ...t, mailed: 0, log: [entry('mail', 'Update sent', `“${text}”`), ...t.log] }))
            },
            sendBudget: (id: string) => change(id, 'Budget sent', withBudget),
            addCall(id: string, call: Omit<Call, 'id'>) {
                change(id, `Call booked, ${near(call.day).toLowerCase()} at ${call.time}`, (t) => ({ ...t, calls: [{ ...call, id: `c${Date.now()}` }, ...t.calls], log: [entry('call', 'Call booked', `${call.what}, ${near(call.day)} at ${call.time}.`), ...t.log] }))
            },
            finishCall: (id: string, call: string) => change(id, 'Marked as done', (t) => ({ ...t, calls: t.calls.map((c) => (c.id === call ? { ...c, done: true } : c)) })),
            cancelCall: (id: string, call: string) => change(id, 'Call cancelled', (t) => ({ ...t, calls: t.calls.filter((c) => c.id !== call) })),
            recordPayment(id: string) {
                const t = find(id)
                const part = paymentsOf(t)[t.paid]
                if (part) change(id, `${money(part.amount)} recorded`, (t) => ({ ...t, paid: t.paid + 1, log: [entry('paid', `${part.label} in`, `${money(part.amount)}, ${t.paid + 1} of 3 payments.`), ...t.log] }))
            },
            addNote: (id: string, text: string) => change(id, null, (t) => ({ ...t, notes: [{ id: `n${Date.now()}`, who: ME, day: 0, text }, ...t.notes], log: [entry('note', 'Note added', text), ...t.log] })),
            addTask: (id: string, task: Omit<Task, 'id'>) => change(id, null, (t) => ({ ...t, tasks: [...t.tasks, { ...task, id: `t${Date.now()}` }] })),
            toggleTask: (id: string, task: string) => change(id, null, (t) => ({ ...t, tasks: t.tasks.map((x) => (x.id === task ? { ...x, done: !x.done } : x)) })),
            letGo(id: string) {
                const undo = putBack(find(id))
                setFilms((list) => list.filter((t) => t.id !== id))
                say(`${find(id).title} archived`, undo)
            },
            create(d: Draft) {
                const id = `film-${Date.now().toString(36)}`
                const ref = Math.max(...latest.current.map((t) => t.ref), 2000) + 1
                const film: Film = {
                    ...{ id, ref, title: d.title, where: 'To be decided', logline: d.logline, start: d.start, crew: d.crew, people: [{ name: d.name }], stops: [{ place: 'To be decided', days: d.days, rate: 900 * d.crew }] },
                    ...{ stage: 'pitch', since: 0, first: 0, producer: ME, email: d.email, phone: '', source: 'Added by hand', every: 7, mailed: 0, paid: 0, calls: [], budgets: [], notes: [], tasks: [] },
                    log: [entry('pitch', 'Film added', d.logline ? `“${d.logline}”` : `${plural(d.days, 'day')} with a crew of ${d.crew}.`)],
                }
                setFilms((list) => [film, ...list])
                say(`${d.title} added`, () => setFilms((list) => list.filter((t) => t.id !== id)))
                return id
            },
        }
    }, [say])

    return { films, toast, dismiss, say, ...actions }
}

type Store = Omit<ReturnType<typeof useFilms>, 'toast' | 'dismiss' | 'create'>
export type App = Store & {
    /** The films the search and the producer leave. */
    shown: Film[]
    openFilm: (id: string | null) => void
    startDraft: () => void
}
const Context = createContext<App | null>(null)
export const AppProvider = Context.Provider
export const useApp = () => useContext(Context)!
