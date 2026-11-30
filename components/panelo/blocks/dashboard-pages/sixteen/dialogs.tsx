'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/panelo/ui/dialog'
import { cn } from '@/components/panelo/lib/utils'

import { focusRing, PROJECTS, type Project, solid, STATUSES, type StatusId } from './data'
import { outline, primary } from './parts'

/* -------------------------------------------------------------------------- */
/*  The two forms the page opens: a new issue and an invite. Both are small,   */
/*  keyboard-first (Enter submits) and close to a toast that says what         */
/*  happened.                                                                  */
/* -------------------------------------------------------------------------- */

const shell = 'max-w-[min(460px,calc(100%-1.5rem))] gap-0 rounded-[14px] p-0 shadow-2xl transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-[0.98] data-ending-style:duration-150 data-starting-style:scale-[0.96] sm:max-w-[460px]'
/**
 * A plain dim behind the form: blurring the whole page on every open reads as the UI dropping out. A page that opens one
 * dialog from another (search hands off to these forms) passes `overlayClassName` to share one dim it renders itself.
 */
export const dim = 'bg-black/25 supports-backdrop-filter:backdrop-blur-none dark:bg-black/55'
const field = 'h-10 w-full rounded-lg bg-transparent px-3 text-base shadow-xs ring-1 ring-border outline-none transition-[box-shadow] placeholder:text-muted-foreground focus:ring-2 focus:ring-ring aria-invalid:ring-destructive sm:text-[14px]'
const label = 'text-[12.5px] font-medium text-muted-foreground'

/** Radio pills over native radios: arrow keys, Tab and screen readers work as they do for any radio group. */
function Choice<T extends string>({ name, legend, value, onChange, options }: { name: string; legend: string; value: T; onChange: (v: T) => void; options: { id: T; label: string; lead?: ReactNode }[] }) {
    return (
        <fieldset>
            <legend className={label}>{legend}</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
                {options.map((o) => (
                    <label key={o.id} className="relative">
                        <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
                        <span className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] text-muted-foreground ring-1 ring-border transition-[background-color,color,box-shadow] duration-150 peer-checked:bg-foreground/[0.06] peer-checked:font-medium peer-checked:text-foreground peer-checked:ring-foreground/40 peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground">
                            {o.lead}
                            {o.label}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

function Footer({ children }: { children: ReactNode }) {
    return <div className="flex items-center justify-end gap-2 border-t border-border/70 px-5 py-3">{children}</div>
}

/* -------------------------------- New issue -------------------------------- */

export function NewIssueDialog({ open, onOpenChange, initialTitle = '', onCreate, overlayClassName = dim }: { open: boolean; onOpenChange: (open: boolean) => void; initialTitle?: string; overlayClassName?: string; onCreate: (issue: { title: string; status: StatusId; project: Project }) => void }) {
    const [title, setTitle] = useState('')
    const [status, setStatus] = useState<StatusId>('todo')
    const [project, setProject] = useState<Project>('iOS app')
    const input = useRef<HTMLInputElement>(null)
    const id = useId()

    useEffect(() => {
        if (!open) return
        setTitle(initialTitle)
        setStatus('todo')
        requestAnimationFrame(() => input.current?.focus())
    }, [open, initialTitle])

    const ready = title.trim().length > 0
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent overlayClassName={overlayClassName} className={shell}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        if (!ready) return
                        onCreate({ title: title.trim(), status, project })
                        onOpenChange(false)
                    }}>
                    <div className="px-5 pt-5">
                        <DialogTitle className="text-[16px] font-semibold tracking-[-0.01em]">New issue</DialogTitle>
                        <DialogDescription className="mt-1 text-[13px] text-muted-foreground">It lands on your plate. You can hand it off later.</DialogDescription>
                    </div>
                    <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor={`${id}-title`} className={label}>
                                Title
                            </label>
                            <input ref={input} id={`${id}-title`} value={title} onChange={(e) => setTitle(e.currentTarget.value)} placeholder="What needs doing?" autoComplete="off" className={field} />
                        </div>
                        <Choice
                            name={`${id}-status`}
                            legend="Status"
                            value={status}
                            onChange={setStatus}
                            options={STATUSES.filter((s) => s.id !== 'done').map((s) => ({ id: s.id, label: s.label, lead: <span aria-hidden className="size-2 rounded-full" style={{ background: solid(s.tone) }} /> }))}
                        />
                        <Choice name={`${id}-project`} legend="Project" value={project} onChange={setProject} options={PROJECTS.map((p) => ({ id: p, label: p }))} />
                    </div>
                    <Footer>
                        <button type="button" onClick={() => onOpenChange(false)} className={outline}>
                            Cancel
                        </button>
                        <button type="submit" disabled={!ready} className={cn(primary, 'disabled:cursor-not-allowed disabled:opacity-40')}>
                            Create issue
                        </button>
                    </Footer>
                </form>
            </DialogContent>
        </Dialog>
    )
}

/* ---------------------------------- Invite --------------------------------- */

type Role = 'member' | 'admin' | 'guest'
const ROLES: { id: Role; label: string }[] = [
    { id: 'member', label: 'Member' },
    { id: 'admin', label: 'Admin' },
    { id: 'guest', label: 'Guest' },
]

export function InviteDialog({ open, onOpenChange, onInvite, overlayClassName = dim }: { open: boolean; onOpenChange: (open: boolean) => void; onInvite: (email: string, role: string) => void; overlayClassName?: string }) {
    const [email, setEmail] = useState('')
    const [role, setRole] = useState<Role>('member')
    const [error, setError] = useState('')
    const input = useRef<HTMLInputElement>(null)
    const id = useId()

    useEffect(() => {
        if (!open) return
        setEmail('')
        setError('')
        setRole('member')
        requestAnimationFrame(() => input.current?.focus())
    }, [open])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent overlayClassName={overlayClassName} className={shell}>
                <form
                    noValidate
                    onSubmit={(e) => {
                        e.preventDefault()
                        // Say what's wrong in words, next to the field, and keep focus there.
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                            setError(email.trim() ? 'That doesn’t look like an email address.' : 'Add an email address to send the invite to.')
                            input.current?.focus()
                            return
                        }
                        onInvite(email.trim(), ROLES.find((r) => r.id === role)!.label.toLowerCase())
                        onOpenChange(false)
                    }}>
                    <div className="px-5 pt-5">
                        <DialogTitle className="text-[16px] font-semibold tracking-[-0.01em]">Invite to Fieldnote</DialogTitle>
                        <DialogDescription className="mt-1 text-[13px] text-muted-foreground">They’ll get an email with a link that works for 7 days.</DialogDescription>
                    </div>
                    <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor={`${id}-email`} className={label}>
                                Email
                            </label>
                            <input
                                ref={input}
                                id={`${id}-email`}
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => (setEmail(e.currentTarget.value), error && setError(''))}
                                placeholder="name@company.com"
                                aria-invalid={!!error}
                                aria-describedby={error ? `${id}-error` : undefined}
                                className={field}
                            />
                            {error ? (
                                <p id={`${id}-error`} className="text-[12.5px] text-destructive">
                                    {error}
                                </p>
                            ) : null}
                        </div>
                        <Choice name={`${id}-role`} legend="Role" value={role} onChange={setRole} options={ROLES} />
                    </div>
                    <Footer>
                        <button type="button" onClick={() => onOpenChange(false)} className={outline}>
                            Cancel
                        </button>
                        <button type="submit" className={cn(primary, focusRing)}>
                            Send invite
                        </button>
                    </Footer>
                </form>
            </DialogContent>
        </Dialog>
    )
}
