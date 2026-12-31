'use client'

import { useId, useRef, useState } from 'react'

import { Dialog, DialogContent, DialogTitle } from '@/components/panelo/ui/dialog'
import { cn } from '@/components/panelo/lib/utils'

import type { Draft } from './app'
import { fromIso, toIso } from './data'
import { field, outline, primary } from './parts'

/** A new film starts the way they all do: who directs, and the film in a line. */
export function NewFilm({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (d: Draft) => void }) {
    return (
        <Dialog open={open} onOpenChange={(o: boolean) => o || onClose()}>
            <DialogContent overlayClassName="bg-black/40 supports-backdrop-filter:backdrop-blur-none dark:bg-black/60" className="max-w-[min(480px,calc(100%-1.5rem))] gap-0 rounded-[20px] p-0 shadow-2xl transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none sm:max-w-[480px]">
                <Form onClose={onClose} onCreate={onCreate} />
            </DialogContent>
        </Dialog>
    )
}

const label = 'mb-1.5 block text-[13px] font-medium'

/** Mounted with the dialog, so every open starts blank. */
function Form({ onClose, onCreate }: { onClose: () => void; onCreate: (d: Draft) => void }) {
    const [v, setV] = useState({ title: '', logline: '', name: '', email: '', date: '', days: '7', crew: '6' })
    const [tried, setTried] = useState(false)
    const form = useRef<HTMLFormElement>(null)
    const id = useId()
    const wrong = {
        title: !v.title.trim() && 'Give it a title',
        name: !v.name.trim() && 'Who is directing?',
        email: !!v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim()) && 'That email looks wrong',
        date: (!v.date || fromIso(v.date) < 0) && 'Pick a day ahead',
        days: !(+v.days >= 1 && +v.days <= 21) && 'From 1 to 21',
        crew: !(+v.crew >= 1 && +v.crew <= 60) && 'From 1 to 60',
    }
    type Key = keyof typeof v
    const bad = (k: Key) => (tried && k !== 'logline' ? wrong[k] : false) || null
    const input = (k: Key, more: React.ComponentProps<'input'> = {}) => (
        <>
            <input {...more} id={`${id}-${k}`} name={k} value={v[k]} autoComplete="off" onChange={(e) => setV({ ...v, [k]: more.inputMode === 'numeric' ? e.target.value.replace(/\D/g, '').slice(0, 2) : e.target.value })} aria-invalid={!!bad(k)} aria-describedby={bad(k) ? `${id}-${k}-error` : undefined} className={cn(field, 'tabular-nums')} />
            {bad(k) ? (
                <p id={`${id}-${k}-error`} className="mt-1 text-[12.5px] leading-4 text-(--late)">
                    {bad(k)}
                </p>
            ) : null}
        </>
    )
    return (
        <form
            ref={form}
            noValidate
            onSubmit={(e) => {
                e.preventDefault()
                setTried(true)
                const first = Object.entries(wrong).find(([, w]) => w)?.[0]
                if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
                onCreate({ title: v.title.trim(), logline: v.logline.trim(), start: fromIso(v.date), days: +v.days, crew: +v.crew, name: v.name.trim(), email: v.email.trim() })
            }}>
            <DialogTitle className="px-5 pt-5 text-[16px] leading-5 font-semibold tracking-[-0.01em]">New film</DialogTitle>
            <div className="grid grid-cols-6 gap-x-3 gap-y-4 px-5 pt-4 pb-5">
                <div className="col-span-6">
                    <label htmlFor={`${id}-title`} className={label}>
                        Title
                    </label>
                    {input('title', { autoFocus: true, placeholder: 'The Keeper', maxLength: 48 })}
                </div>
                <div className="col-span-6">
                    <label htmlFor={`${id}-logline`} className={label}>
                        Logline <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <textarea id={`${id}-logline`} rows={2} maxLength={160} value={v.logline} onChange={(e) => setV({ ...v, logline: e.target.value })} placeholder="The film in one line" className={cn(field, 'h-auto resize-none py-2 leading-5')} />
                </div>
                <div className="col-span-6 sm:col-span-3">
                    <label htmlFor={`${id}-name`} className={label}>
                        Director
                    </label>
                    {input('name', { placeholder: 'Full name', maxLength: 48 })}
                </div>
                <div className="col-span-6 sm:col-span-3">
                    <label htmlFor={`${id}-email`} className={label}>
                        Email <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    {input('email', { type: 'email' })}
                </div>
                <div className="col-span-6 sm:col-span-2">
                    <label htmlFor={`${id}-date`} className={label}>
                        First day
                    </label>
                    {input('date', { type: 'date', min: toIso(0) })}
                </div>
                <div className="col-span-3 sm:col-span-2">
                    <label htmlFor={`${id}-days`} className={label}>
                        Days
                    </label>
                    {input('days', { inputMode: 'numeric' })}
                </div>
                <div className="col-span-3 sm:col-span-2">
                    <label htmlFor={`${id}-crew`} className={label}>
                        Crew
                    </label>
                    {input('crew', { inputMode: 'numeric' })}
                </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border/70 px-5 py-3">
                <button type="button" onClick={onClose} className={outline}>
                    Cancel
                </button>
                <button type="submit" className={primary}>
                    Add film
                </button>
            </div>
        </form>
    )
}
