'use client'

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, Check, ChevronDown, ChevronUp, CircleCheck, Copy, Plus, StickyNote, UserPlus, X } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { ago, type Contact, compact, type Deal, emailOf, type Entry, type EntryKind, firstName, longDate, money, PEOPLE, plural, shortDate, type StageId, STAGES, stageOf, territoryOf, weighted } from './data'
import { Due, Face, focusRing, hue, type Icon, iconButton, insetFocus, Mark, outline, Picker, primary, raise, StageDot, STEP_ICON, Touches } from './parts'
import { about, ownerOptions, RowMenu } from './table'

/* -------------------------------------------------------------------------- */
/*  One deal, beside the table: what it's worth, where it is on the path       */
/*  (press a stage to move it), what happens next, the facts, and everything   */
/*  that has happened, with a note box at the foot. The arrows step through    */
/*  the deals in view.                                                         */
/* -------------------------------------------------------------------------- */

type Props = { deal: Deal; place: { at: number; of: number }; onStep: (by: 1 | -1) => void; onClose: () => void }

export function DealRecord({ deal: d, place, onStep, onClose }: Props) {
    const { assign, addNote } = useApp()
    const titleId = useId()
    return (
        <section aria-labelledby={titleId} className="flex h-full min-h-0 flex-col">
            <header className="flex h-12 shrink-0 items-center gap-0.5 ps-3 pe-3">
                <button type="button" aria-label="Previous deal" disabled={place.at <= 0} onClick={() => onStep(-1)} className={cn(iconButton, '[&_svg]:size-4')}>
                    <ChevronUp aria-hidden />
                </button>
                <button type="button" aria-label="Next deal" disabled={place.at < 0 || place.at >= place.of - 1} onClick={() => onStep(1)} className={cn(iconButton, '[&_svg]:size-4')}>
                    <ChevronDown aria-hidden />
                </button>
                <p className="ms-1.5 me-auto text-[12.5px] text-muted-foreground tabular-nums">{place.at < 0 ? 'Not in this view' : `${place.at + 1} of ${place.of}`}</p>
                <RowMenu deal={d} className="size-8 rounded-lg" />
                <button type="button" aria-label="Close deal" onClick={onClose} className={cn(iconButton, '[&_svg]:size-4')}>
                    <X aria-hidden />
                </button>
            </header>

            {/* Keyed by deal, so a half-typed step never follows you to the next one. */}
            <div key={d.id} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-6 [scrollbar-width:thin]">
                <div className="flex items-center gap-3">
                    <Mark deal={d} className="size-10 rounded-[10px] text-[16px]" />
                    <div className="min-w-0">
                        <h2 id={titleId} tabIndex={-1} data-record-title className="truncate text-[17px] leading-6 font-semibold tracking-[-0.01em] outline-none">
                            {d.company}
                        </h2>
                        <p className="truncate text-[13px] leading-[18px] text-muted-foreground">
                            {about(d)} · {territoryOf(d.territory).label}
                        </p>
                    </div>
                </div>

                <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 tabular-nums">
                    <span className="text-[26px] leading-8 font-semibold tracking-[-0.02em]">{money(d.value)}</span>
                    <span className="text-[13px] text-muted-foreground">
                        {d.stage === 'won' ? `Won ${shortDate(d.close)}` : <>{d.win}% chance, worth <span className="text-foreground">{compact(weighted([d]))}</span></>}
                    </span>
                </p>

                <StagePath deal={d} />
                <Next deal={d} />

                <dl className="mt-6 grid grid-cols-[96px_minmax(0,1fr)] items-center gap-y-1 text-[13.5px]">
                    <Fact name="Owner">
                        <Picker
                            label="Owner"
                            triggerLabel={`Owner: ${PEOPLE[d.owner].name}. Hand to someone else`}
                            value={d.owner}
                            options={ownerOptions}
                            onPick={(p) => assign([d.id], p)}
                            className={cn('-ms-1.5 flex h-7 cursor-pointer items-center gap-2 rounded-md px-1.5 transition-colors duration-150 hover:bg-foreground/[0.05] data-open:bg-foreground/[0.05] [&>svg]:size-3.5 [&>svg]:text-muted-foreground', insetFocus)}
                            trigger={
                                <>
                                    <Face id={d.owner} className="size-5" />
                                    {PEOPLE[d.owner].name}
                                    <ChevronDown aria-hidden />
                                </>
                            }
                        />
                    </Fact>
                    <Fact name={d.stage === 'won' ? 'Won on' : 'Closes'}>
                        <span className="tabular-nums">{longDate(d.close)}</span>
                    </Fact>
                    {d.people.map((c, i) => (
                        <Fact key={c.name} name={i ? '' : d.people.length > 1 ? 'Contacts' : 'Contact'}>
                            <Person deal={d} contact={c} />
                        </Fact>
                    ))}
                </dl>

                <div className="mt-6 flex items-end justify-between gap-4 border-t border-border/70 pt-5">
                    <div>
                        <h3 className="text-[13.5px] font-medium">Activity</h3>
                        <p className={cn('text-[13px] leading-5 tabular-nums', d.stage !== 'won' && d.touched >= 10 ? 'text-(--late)' : 'text-muted-foreground')}>
                            {plural(d.weeks.reduce((a, b) => a + b, 0), 'touch', 'touches')}, last {ago(d.touched).toLowerCase()}
                        </p>
                    </div>
                    <Touches weeks={d.weeks} dot={6} gap={3} />
                </div>
                <History log={d.log} />
            </div>

            <NoteBox key={`note-${d.id}`} company={d.company} onNote={(note) => addNote(d.id, note)} />
        </section>
    )
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
    return (
        <>
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="flex min-h-8 min-w-0 items-center">{children}</dd>
        </>
    )
}

/** A contact and their title; the button copies their address. */
function Person({ deal, contact }: { deal: Deal; contact: Contact }) {
    return (
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="min-w-0 truncate">
                {contact.name} <span className="text-muted-foreground">· {contact.title}</span>
            </span>
            <CopyEmail email={emailOf(deal, contact)} name={contact.name} />
        </span>
    )
}

export function CopyEmail({ email, name }: { email: string; name: string }) {
    const [copied, setCopied] = useState(false)
    const { say } = useApp()
    useEffect(() => {
        if (!copied) return
        const id = setTimeout(() => setCopied(false), 1600)
        return () => clearTimeout(id)
    }, [copied])
    const copy = () =>
        navigator.clipboard.writeText(email).then(
            () => (setCopied(true), say(`Copied ${email}`)),
            () => say(`Couldn’t copy. It’s ${email}`)
        )
    const swap = 'col-start-1 row-start-1 transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
    return (
        <button type="button" aria-label={`Copy ${name}’s email`} title={email} onClick={copy} className={cn(iconButton, 'size-7 rounded-md [&_svg]:size-4')}>
            <Copy aria-hidden className={cn(swap, copied && 'scale-25 opacity-0 blur-[4px]')} />
            <Check aria-hidden className={cn(swap, 'text-foreground', !copied && 'scale-25 opacity-0 blur-[4px]')} />
        </button>
    )
}

/* ---------------------------------- Stage --------------------------------- */

/** The path to won as six steps, filled up to where the deal is. Native radios, so the arrow keys work it. */
function StagePath({ deal }: { deal: Deal }) {
    const { moveTo } = useApp()
    const [over, setOver] = useState<StageId | null>(null)
    const name = useId()
    const at = STAGES.findIndex((s) => s.id === deal.stage)
    const peek = over && over !== deal.stage ? over : null
    return (
        <fieldset className="mt-4" onPointerLeave={() => setOver(null)}>
            <legend className="sr-only">Stage</legend>
            <p aria-hidden className="flex h-5 items-center gap-1.5 text-[13px]">
                <StageDot id={peek ?? deal.stage} />
                <span className="font-medium">{peek ? `Move to ${stageOf(peek).label}` : stageOf(deal.stage).label}</span>
                <span className="ms-auto text-muted-foreground tabular-nums">{peek ? `${stageOf(peek).win}% chance` : deal.since ? `${plural(deal.since, 'day')} here` : 'Since today'}</span>
            </p>
            <div className="mt-1 flex gap-[3px]">
                {STAGES.map((s, i) => (
                    <label key={s.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(s.id)} className="group/step relative flex h-7 flex-1 cursor-pointer items-center">
                        <input type="radio" name={name} value={s.id} checked={s.id === deal.stage} onChange={() => moveTo([deal.id], s.id)} className="peer sr-only" />
                        <span className="sr-only">{s.label}</span>
                        <span
                            aria-hidden
                            className={cn(
                                'h-2 w-full transition-[background-color,height] duration-200 ease-out group-hover/step:h-3 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card motion-reduce:transition-none',
                                i === 0 ? 'rounded-s-full rounded-e-[2px]' : i === STAGES.length - 1 ? 'rounded-s-[2px] rounded-e-full' : 'rounded-[2px]'
                            )}
                            style={{ background: i <= at ? hue(deal.stage) : 'color-mix(in oklab, var(--foreground) 9%, transparent)' }}
                        />
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

/* -------------------------------- Next step ------------------------------- */

const WHEN = [
    { due: 0, label: 'Today' },
    { due: 1, label: 'Tomorrow' },
    { due: 4, label: 'Friday' },
    { due: 7, label: 'Next week' },
]

/** What happens next, with a check that finishes it. Once it's done the same card asks what follows. */
function Next({ deal }: { deal: Deal }) {
    const { finishStep, addStep } = useApp()
    const [text, setText] = useState('')
    const [due, setDue] = useState(1)
    const name = useId()
    const Glyph = deal.step ? STEP_ICON[deal.step.kind] : null
    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (!text.trim()) return
        addStep(deal.id, { kind: kindOf(text), text: text.trim(), due })
        setText('')
    }
    return (
        <div className={cn('mt-4 rounded-xl bg-card', raise)}>
            {deal.step && Glyph ? (
                <div className="flex items-center gap-2.5 p-3">
                    <Glyph aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    <p className="min-w-0 flex-1 text-[13.5px] leading-5 text-pretty">
                        <span className="sr-only">Next step: </span>
                        {deal.step.text}
                    </p>
                    <Due step={deal.step} />
                    <button type="button" onClick={() => finishStep(deal.id)} className={cn(outline, 'h-7 rounded-md ps-2 pe-2.5')}>
                        <Check aria-hidden />
                        Done
                    </button>
                </div>
            ) : (
                <form onSubmit={submit} className="p-1">
                    <input
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        aria-label="Next step"
                        placeholder="What happens next?"
                        autoComplete="off"
                        className="h-9 w-full rounded-lg bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground sm:text-[13.5px]"
                    />
                    <div className="flex items-center gap-1 ps-1 pe-1 pb-1">
                        {WHEN.map((w) => (
                            <label key={w.due} className="relative">
                                <input type="radio" name={name} checked={due === w.due} onChange={() => setDue(w.due)} className="peer sr-only" />
                                <span className="flex h-7 cursor-pointer items-center rounded-md px-1.5 text-[12.5px] whitespace-nowrap text-muted-foreground transition-colors duration-150 peer-checked:bg-foreground/[0.07] peer-checked:font-medium peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground">{w.label}</span>
                            </label>
                        ))}
                        <button type="submit" disabled={!text.trim()} className={cn(primary, 'ms-auto h-7 rounded-md px-2.5')}>
                            Add
                        </button>
                    </div>
                </form>
            )}
        </div>
    )
}

/** The step's icon, read from what was typed. */
const kindOf = (text: string) => (/\b(call|ring|phone)\b/i.test(text) ? 'call' : /\bdemo\b/i.test(text) ? 'demo' : /\b(meet|meeting|review|sync|workshop)\b/i.test(text) ? 'meeting' : /\b(contract|redlines|proposal|quote|draft)\b/i.test(text) ? 'doc' : 'email')

/* --------------------------------- History -------------------------------- */

const ENTRY_ICON: Record<EntryKind, Icon> = { ...STEP_ICON, note: StickyNote, stage: ArrowRight, owner: UserPlus, done: CircleCheck, created: Plus }

function History({ log }: { log: Entry[] }) {
    return (
        <ol className="mt-5">
            {log.map((e, i) => {
                const Glyph = ENTRY_ICON[e.kind]
                return (
                    <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                        {i < log.length - 1 ? <span aria-hidden className="absolute start-[11.5px] top-7 bottom-1 w-px bg-border" /> : null}
                        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground/[0.05] text-foreground/60">
                            <Glyph className={cn('size-3.5', e.kind === 'stage' && 'rtl:-scale-x-100')} />
                        </span>
                        <div className="min-w-0 flex-1 pt-0.5 text-[13px] leading-5">
                            <p className="flex justify-between gap-3">
                                <span>
                                    {e.text} <span className="text-muted-foreground">· {firstName(e.who)}</span>
                                </span>
                                <time className="shrink-0 text-muted-foreground tabular-nums">{e.day > -7 ? ago(-e.day) : shortDate(e.day)}</time>
                            </p>
                            {e.note ? <p className="mt-1 rounded-lg bg-foreground/[0.04] px-2.5 py-1.5 text-pretty break-words whitespace-pre-line">{e.note}</p> : null}
                        </div>
                    </li>
                )
            })}
        </ol>
    )
}

/** Enter sends; Shift+Enter starts a line. The box grows with what's typed. */
function NoteBox({ company, onNote }: { company: string; onNote: (note: string) => void }) {
    const [note, setNote] = useState('')
    const field = useRef<HTMLTextAreaElement>(null)
    const send = () => {
        if (!note.trim()) return
        onNote(note.trim())
        setNote('')
        field.current?.focus()
    }
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                send()
            }}
            className="shrink-0 border-t border-border/70 p-3">
            <div className={cn('flex items-end gap-1 rounded-xl bg-card p-1 has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring', raise)}>
                <textarea
                    ref={field}
                    rows={1}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
                        e.preventDefault()
                        send()
                    }}
                    aria-label={`Note on ${company}`}
                    placeholder="Leave a note"
                    className="field-sizing-content max-h-32 min-h-8 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-base leading-5 outline-none placeholder:text-muted-foreground sm:text-[13.5px]"
                />
                <button type="submit" aria-label="Save the note" disabled={!note.trim()} className={cn(primary, 'size-8 px-0', focusRing)}>
                    <ArrowUp aria-hidden />
                </button>
            </div>
        </form>
    )
}
