'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Link } from '@keyline-icons/react'

import { cn } from '@/components/panelo/lib/utils'

import { focusRing, type Item } from './data'
import { outline } from './parts'

/* -------------------------------------------------------------------------- */
/*  What the panels share: the issues (they change as you create, hand off     */
/*  and undo), the actions that cross panels, and one toast at a time.         */
/* -------------------------------------------------------------------------- */

export type ToastInput = { message: string; action?: { label: string; run: () => void } }

export type Work = {
    items: Item[]
    /** The issue row to flash after you jump to it. */
    flash: string | null
    openIssue: (id: string) => void
    newIssue: (title?: string) => void
    invite: () => void
    search: () => void
    toast: (toast: ToastInput) => void
    /** Hand one of your issues to someone else; the toast offers Undo. */
    handOff: (id: string, to: string) => void
    /** Activity entries you haven't opened yet. */
    unread: string[]
    markRead: (id: string) => void
}

export const WorkContext = createContext<Work | null>(null)

export function useWork() {
    const work = useContext(WorkContext)
    if (!work) throw new Error('useWork() needs <WorkContext.Provider> (see index.tsx)')
    return work
}

/* ---------------------------------- Toasts --------------------------------- */

type Live = ToastInput & { id: number; leaving: boolean }

/**
 * One toast at a time, bottom centre: a new one replaces the last in place. It rises in over 250ms, waits 4.5s (longer
 * while pointed at or focused), then sinks out faster than it came. The region is always mounted, so screen
 * readers hear each message.
 */
export function useToasts() {
    const [current, setCurrent] = useState<Live | null>(null)
    const timers = useRef<number[]>([])
    const clear = () => {
        timers.current.forEach((t) => window.clearTimeout(t))
        timers.current = []
    }
    const leave = useCallback(() => {
        clear()
        setCurrent((t) => (t ? { ...t, leaving: true } : t))
        timers.current.push(window.setTimeout(() => setCurrent(null), 160))
    }, [])
    const arm = useCallback(() => {
        clear()
        timers.current.push(window.setTimeout(leave, 4500))
    }, [leave])
    const toast = useCallback(
        (input: ToastInput) => {
            // A toast that replaces a visible one changes in place; only a toast arriving from nothing rises in.
            setCurrent((prev) => ({ ...input, id: prev && !prev.leaving ? prev.id : Date.now(), leaving: false }))
            arm()
        },
        [arm]
    )
    useEffect(() => clear, [])

    const element = (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4">
            {current ? (
                <div
                    key={current.id}
                    onPointerEnter={clear}
                    onPointerLeave={arm}
                    onFocus={clear}
                    onBlur={arm}
                    className={cn(
                        'pointer-events-auto flex max-w-[min(440px,100%)] items-center gap-3 rounded-xl bg-foreground py-2 ps-3.5 pe-2 text-[13px] text-background shadow-lg transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none',
                        current.leaving && 'translate-y-1.5 opacity-0 duration-150 ease-out'
                    )}>
                    <span aria-hidden className="grid size-4 shrink-0 place-items-center rounded-full" style={{ background: 'var(--wk-accent)' }}>
                        <Check className="size-2.5 text-white" strokeWidth={3} />
                    </span>
                    <span className="min-w-0 flex-1 py-1">{current.message}</span>
                    {current.action ? (
                        <button
                            type="button"
                            onClick={() => (current.action!.run(), leave())}
                            className={cn('h-7 shrink-0 cursor-pointer rounded-md px-2 font-semibold transition-colors hover:bg-background/15', focusRing, 'focus-visible:ring-offset-foreground')}>
                            {current.action.label}
                        </button>
                    ) : null}
                </div>
            ) : null}
        </div>
    )
    return { toast, element }
}

/* ------------------------------- Copy button ------------------------------- */

/**
 * Copies a link and says so in place: the label and icon cross-fade to "Copied" for 1.6s. Both labels share one
 * grid cell, so the button never changes width.
 */
export function CopyButton({ text, label, className, children }: { text: string; label: string; className?: string; children?: ReactNode }) {
    const [copied, setCopied] = useState(false)
    const timer = useRef<number | null>(null)
    useEffect(() => () => window.clearTimeout(timer.current ?? undefined), [])
    return (
        <button
            type="button"
            onClick={() => {
                navigator.clipboard?.writeText(text).catch(() => {})
                setCopied(true)
                window.clearTimeout(timer.current ?? undefined)
                timer.current = window.setTimeout(() => setCopied(false), 1600)
            }}
            className={cn(outline, className)}>
            <span className="relative grid size-4 place-items-center">
                <span className={cn('absolute transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none', copied ? 'scale-50 opacity-0' : 'opacity-100')}>{children ?? <Link aria-hidden />}</span>
                <Check aria-hidden className={cn('absolute transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none', copied ? 'opacity-100 !text-foreground' : 'scale-50 opacity-0')} />
            </span>
            <span className="grid *:col-start-1 *:row-start-1">
                <span className={cn('transition-opacity duration-150', copied && 'opacity-0')}>{label}</span>
                <span aria-hidden className={cn('transition-opacity duration-150', !copied && 'opacity-0')}>
                    Copied
                </span>
            </span>
            <span role="status" className="sr-only">
                {copied ? 'Link copied' : ''}
            </span>
        </button>
    )
}
