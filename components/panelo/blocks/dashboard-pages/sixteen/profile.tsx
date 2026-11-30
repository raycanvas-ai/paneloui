'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { CirclePlus, MessageSquare, Sparkles, SquarePen } from '@keyline-icons/react'
import { BadgeCheck, Calendar, Clock, Sparkles as SparklesFill, Users } from '@keyline-icons/react/fill'

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/panelo/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/panelo/ui/popover'
import { cn } from '@/components/panelo/lib/utils'

import { CopyButton, useWork } from './app'
import { profile, recap, upcoming } from './data'
import { Face, outline, primary, tile } from './parts'

const ICONS = { clock: Clock, calendar: Calendar, people: Users }

/** A teammate's card: who they are, how their sprint is going, what's next, and a recap on request. */
export function ProfilePanel() {
    const { person } = profile
    return (
        <div className="flex min-h-full flex-col pb-5">
            <div className="relative mx-1.5 mt-1.5 h-[128px] overflow-hidden rounded-xl">
                <BannerArt />
                <button type="button" aria-label="Edit cover" className={cn(outline, 'absolute end-2.5 top-2.5 size-7 bg-card/70 px-0 backdrop-blur-sm hover:bg-card/90 [&_svg]:size-[15px]')}>
                    <SquarePen aria-hidden />
                </button>
            </div>

            <div className="px-6">
                <Face person={person} className="relative -mt-[46px] size-[76px] text-[76px] ring-4 ring-card" />
                <h2 className="mt-3 flex items-center gap-1.5 text-[19px] leading-6 font-semibold tracking-[-0.015em]">
                    {person.name}
                    <BadgeCheck className="size-[18px] shrink-0" style={{ color: 'var(--wk-accent)' }} aria-label="Verified" role="img" />
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
                    <span dir="ltr">{profile.handle}</span>
                    <span aria-hidden className="size-0.5 rounded-full bg-muted-foreground/60" />
                    {person.role}
                    <span className="inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium" style={{ background: 'color-mix(in oklab, var(--tone-green-solid) 14%, transparent)', color: 'color-mix(in oklab, var(--tone-green-solid) 66%, var(--foreground))' }}>
                        <span aria-hidden className="size-1.5 rounded-full bg-current" />
                        Online
                    </span>
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2">
                    <MessageButton />
                    <HandOffMenu />
                    <CopyButton text={`https://fieldnote.app/people/${person.id}`} label="Share" className={action} />
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-2">
                    <div className={cn(tile, 'px-3.5 py-3')}>
                        <dt className="text-[12.5px] text-muted-foreground">Member since</dt>
                        <dd className="mt-1 text-[14.5px] font-medium tabular-nums">{profile.joined}</dd>
                    </div>
                    <div className={cn(tile, 'px-3.5 py-3')}>
                        <dt className="text-[12.5px] text-muted-foreground">Local time · {profile.city}</dt>
                        <dd className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-[14.5px] font-medium tabular-nums">{profile.localTime}</span>
                            <span dir="ltr" className="text-[11.5px] text-muted-foreground tabular-nums">
                                {profile.offset}
                            </span>
                        </dd>
                    </div>
                </dl>
                <SprintMeter />

                <h3 className="mt-7 text-[14.5px] font-semibold tracking-[-0.01em]">Next up</h3>
                <ul className="mt-3 flex flex-col gap-3">
                    {upcoming.map((u) => {
                        const Glyph = ICONS[u.icon]
                        return (
                            <li key={u.id} className="flex items-center gap-3">
                                {/* Only the next event carries the accent; the rest wait in grey. */}
                                <span className="grid size-[34px] shrink-0 place-items-center rounded-[9px] ring-1 ring-border" style={u.soon ? { background: 'color-mix(in oklab, var(--wk-accent) 12%, transparent)', color: 'var(--wk-accent)' } : undefined}>
                                    <Glyph className={cn('size-[17px]', !u.soon && 'text-muted-foreground')} aria-hidden />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-[13.5px] leading-[18px] font-medium">{u.title}</span>
                                    <span className="block truncate text-[12px] leading-4 text-muted-foreground tabular-nums">{u.when}</span>
                                </span>
                                {u.soon ? (
                                    <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums" style={{ background: 'color-mix(in oklab, var(--wk-accent) 12%, transparent)', color: 'color-mix(in oklab, var(--wk-accent) 62%, var(--foreground))' }}>
                                        {u.soon}
                                    </span>
                                ) : null}
                            </li>
                        )
                    })}
                </ul>
            </div>

            {/* The recap sits at the foot when there's room, and keeps a gap above it when there isn't. */}
            <div aria-hidden className="min-h-8 flex-1" />
            <RecapCard />
        </div>
    )
}

const action = 'px-1.5 text-[12.5px] [&_svg]:size-3.5'

/** Message: a small composer under the button. ⌘/Ctrl+Enter sends; sending closes it and says so. */
function MessageButton() {
    const { toast } = useWork()
    const [open, setOpen] = useState(false)
    const [text, setText] = useState('')
    const { person } = profile
    const send = () => {
        if (!text.trim()) return
        setOpen(false)
        setText('')
        toast({ message: `Sent to ${person.short}. They're online now.` })
    }
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger className={cn(outline, action, 'aria-expanded:bg-foreground/[0.05]')}>
                <MessageSquare aria-hidden />
                Message
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={6} className="w-[min(300px,calc(100vw-2rem))] rounded-xl p-3 shadow-lg">
                <form onSubmit={(e) => (e.preventDefault(), send())}>
                    <label htmlFor="wk-message" className="text-[12.5px] font-medium text-muted-foreground">
                        Message {person.short}
                    </label>
                    <textarea
                        id="wk-message"
                        autoFocus
                        rows={3}
                        value={text}
                        onChange={(e) => setText(e.currentTarget.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && (e.preventDefault(), send())}
                        placeholder="Quick one about the demo…"
                        className="mt-2 w-full resize-none rounded-lg bg-transparent px-2.5 py-2 text-base ring-1 ring-border outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring sm:text-[13.5px]"
                    />
                    <div className="mt-2 flex items-center justify-between">
                        <span className="text-[11.5px] text-muted-foreground">⌘ Enter to send</span>
                        <button type="submit" disabled={!text.trim()} className={cn(primary, 'h-7 px-2.5 text-[12.5px] disabled:cursor-not-allowed disabled:opacity-40')}>
                            Send
                        </button>
                    </div>
                </form>
            </PopoverContent>
        </Popover>
    )
}

/** Assign: hand one of your open issues to this teammate. The toast offers Undo. */
function HandOffMenu() {
    const { items, handOff } = useWork()
    const open = items.filter((i) => i.mine.includes('assigned') && i.status !== 'done')
    const { person } = profile
    return (
        <DropdownMenu>
            <DropdownMenuTrigger className={cn(outline, action, 'aria-expanded:bg-foreground/[0.05]')}>
                <CirclePlus aria-hidden />
                Assign
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-64">
                <DropdownMenuLabel className="text-[12px] text-muted-foreground">Hand off to {person.short}</DropdownMenuLabel>
                {open.length ? (
                    open.map((i) => (
                        <DropdownMenuItem key={i.id} onClick={() => handOff(i.id, person.id)} className="gap-2.5">
                            <span className="w-11 shrink-0 font-mono text-[11.5px] text-muted-foreground">{i.id}</span>
                            <span className="truncate">{i.title}</span>
                        </DropdownMenuItem>
                    ))
                ) : (
                    <DropdownMenuItem disabled>Nothing open on you</DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

/** Sprint progress: the done share in the accent, the knob where it stops, a tick per item still open. */
function SprintMeter() {
    const { name, done, of } = profile.sprint
    const share = Math.round((done / of) * 100)
    return (
        <div className={cn(tile, 'mt-2 px-3.5 py-3')}>
            <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="text-muted-foreground">
                    {name} <span className="text-[12px] tabular-nums">
                        · {done} of {of} shipped
                    </span>
                </span>
                <span className="font-semibold tabular-nums">{share}%</span>
            </div>
            <div role="progressbar" aria-label={`${name}: ${done} of ${of} items done`} aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} className="relative mt-2.5 flex h-3 items-center">
                <span aria-hidden className="h-1.5 rounded-full" style={{ width: `${share}%`, background: 'var(--wk-accent)' }} />
                <span aria-hidden className="absolute size-3.5 -translate-x-1/2 rounded-full bg-card rtl:translate-x-1/2" style={{ insetInlineStart: `${share}%`, boxShadow: '0 0 0 3px var(--wk-accent), 0 1px 3px rgb(0 0 0 / 0.25)' }} />
                <span aria-hidden className="ms-3 flex h-2.5 flex-1 justify-between">
                    {Array.from({ length: of - done }, (_, i) => (
                        <span key={i} className="w-0.5 rounded-full bg-foreground/15" />
                    ))}
                </span>
            </div>
        </div>
    )
}

/** A dot grid (SVG pattern) on a flat tint: texture without colour gradients. */
function Dots({ className }: { className?: string }) {
    const id = useId()
    return (
        <svg aria-hidden className={cn('pointer-events-none absolute', className)}>
            <defs>
                <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="1.5" cy="1.5" r="1" style={{ fill: 'color-mix(in oklab, var(--foreground) 16%, transparent)' }} />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
    )
}

/** The cover: a flat wash of the card with a dot grid. No gradients, so it sits quietly in light and dark. */
function BannerArt() {
    return (
        <div aria-hidden className="absolute inset-0 bg-foreground/[0.04]">
            <Dots className="inset-0 size-full" />
        </div>
    )
}

/* ---------------------------------- Recap ---------------------------------- */

/** "Catch up in 20 seconds": asks for a recap, writes it out, and lets you put it off. */
function RecapCard() {
    const [state, setState] = useState<'idle' | 'loading' | 'done' | 'later'>('idle')
    const [typed, setTyped] = useState(0)
    const timer = useRef<number | null>(null)
    // The card renders in the aside and in the phone sheet, so its heading id must be unique per copy.
    const titleId = useId()
    const { items } = useWork()
    const mine = items.filter((i) => i.mine.includes('assigned'))
    const shipped = mine.filter((i) => i.status === 'done').length
    const today = mine.filter((i) => i.due === 'Today').length

    useEffect(() => {
        if (state !== 'loading') return
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reduce) {
            setTyped(recap.length)
            setState('done')
            return
        }
        // Words arrive a few at a time, like a reply being written.
        let i = 0
        timer.current = window.setInterval(() => {
            i = Math.min(recap.length, recap.indexOf(' ', i + 6) === -1 ? recap.length : recap.indexOf(' ', i + 6))
            setTyped(i)
            if (i >= recap.length) {
                window.clearInterval(timer.current!)
                setState('done')
            }
        }, 45)
        return () => window.clearInterval(timer.current!)
    }, [state])

    if (state === 'later') {
        return (
            <div className="mx-4">
                <button type="button" onClick={() => setState('idle')} className={cn(outline, 'w-full')}>
                    <Sparkles aria-hidden />
                    Summarize my week
                </button>
            </div>
        )
    }

    const writing = state === 'loading' || state === 'done'
    return (
        <section
            aria-labelledby={titleId}
            className="relative isolate mx-4 overflow-hidden rounded-[14px] p-5 ring-1 ring-border/70"
            style={{ background: 'color-mix(in oklab, var(--foreground) 2.5%, var(--card))' }}>
            <Dots className="end-0 top-0 -z-10 h-20 w-32 opacity-70" />
            <span className="grid size-[34px] place-items-center rounded-[9px] bg-card shadow-xs ring-1 ring-border" style={{ color: 'var(--wk-accent)' }}>
                <SparklesFill className="size-4" aria-hidden />
            </span>
            <h3 id={titleId} className="mt-4 text-[16px] leading-6 font-semibold tracking-[-0.01em]">
                Catch up in 20 seconds
            </h3>
            <p role="status" className="mt-1 min-h-10 text-[13px] leading-5 text-muted-foreground">
                {writing ? (
                    <>
                        <span className="text-foreground/90">{recap.slice(0, typed)}</span>
                        {state === 'loading' ? <span aria-hidden className="ms-0.5 inline-block h-3.5 w-px translate-y-0.5 animate-pulse bg-foreground" /> : null}
                    </>
                ) : (
                    `${shipped} shipped, ${today} due today. Get the short version before standup.`
                )}
            </p>
            <div className="mt-4 flex items-center gap-2">
                <button type="button" disabled={state === 'loading'} onClick={() => (setTyped(0), setState('loading'))} className={cn(primary, 'disabled:cursor-progress disabled:opacity-70')}>
                    <SparklesFill aria-hidden />
                    {/* Both labels share one cell, so the button keeps its width as the label swaps. */}
                    <span className="grid *:col-start-1 *:row-start-1">
                        <span aria-hidden={state !== 'idle'} className={cn('transition-opacity duration-150', state !== 'idle' && 'opacity-0')}>
                            Summarize
                        </span>
                        <span aria-hidden={state === 'idle'} className={cn('transition-opacity duration-150', state === 'idle' && 'opacity-0')}>
                            {state === 'loading' ? 'Writing…' : 'Again'}
                        </span>
                    </span>
                </button>
                <button type="button" onClick={() => setState('later')} className={cn(outline, 'bg-foreground/[0.05] shadow-none ring-0 hover:bg-foreground/[0.09]')}>
                    Not now
                </button>
            </div>
        </section>
    )
}
