'use client'

import type { ReactNode } from 'react'
import { ChevronsUpDown, Film as FilmIcon, Moon, User, Users, Wallet, X } from '@keyline-icons/react'
import { Film as FilmsFill, Users as PeopleFill, Wallet as PaymentsFill } from '@keyline-icons/react/fill'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/react/menu'

import { cn } from '@/components/panelo/lib/utils'

import { useApp } from './app'
import { COMPANY, isOpen, countdown, ME, paymentsOf, PRODUCER_IDS, PRODUCERS, type ProducerId, plural } from './data'
import { Face, SaltboxMark, type Icon, iconButton, insetFocus, menuItem, nth, Photo, popup, raise, setTheme, useGlide } from './parts'

/* -------------------------------------------------------------------------- */
/*  The pages, what shoots next, and the team with what each has on. A     */
/*  producer is a filter: press one and every page shows only theirs.           */
/* -------------------------------------------------------------------------- */

export type PageId = 'films' | 'people' | 'payments'
export const PAGES: { id: PageId; label: string; icon: Icon; on: Icon }[] = [
    { id: 'films', label: 'Films', icon: FilmIcon, on: FilmsFill },
    { id: 'people', label: 'Directors', icon: Users, on: PeopleFill },
    { id: 'payments', label: 'Payments', icon: Wallet, on: PaymentsFill },
]

const row = cn(
    'relative flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start text-[13px] text-foreground/75 transition-[background-color,color] duration-150 ease-out hover:text-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-foreground/55',
    'not-aria-[current=page]:hover:bg-foreground/[0.045] aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:[&>svg]:text-foreground',
    // Until the pill is placed (and with no script) the current row paints itself.
    'not-group-data-glide/nav:aria-[current=page]:bg-card',
    insetFocus
)
const count = 'ms-auto ps-2 text-[12.5px] font-normal text-(--quiet) tabular-nums'
const Heading = ({ children }: { children: ReactNode }) => <h2 className="flex h-8 items-end px-2 pb-1.5 text-[12px] leading-4 text-(--quiet)">{children}</h2>

type Props = { page: PageId; onPage: (id: PageId) => void; producer: ProducerId | 'all'; onProducer: (id: ProducerId | 'all') => void; onClose?: () => void }

export function Sidebar({ page, onPage, producer, onProducer, onClose }: Props) {
    const { films, openFilm } = useApp()
    const { track, pill } = useGlide('[aria-current=page]')
    const late = films.filter((t) => paymentsOf(t).some((p) => p.late)).length
    const counts: Record<PageId, ReactNode> = {
        films: films.length,
        people: films.flatMap((t) => t.people).length,
        payments: late ? <bdi className="font-medium text-(--late)">{late} late</bdi> : null,
    }
    const next = films.filter((t) => t.stage === 'greenlit' && t.start >= 0).sort((a, b) => a.start - b.start)
    const making = films.filter((t) => t.stage === 'production')
    return (
        <div className="flex h-full min-h-0 w-[232px] flex-col px-2 select-none">
            <div className="flex h-14 shrink-0 items-center gap-2.5 ps-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-(--brand) text-(--on-brand)">
                    <SaltboxMark className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold tracking-[-0.01em]">{COMPANY}</span>
                {onClose ? (
                    <button type="button" aria-label="Close navigation" onClick={onClose} className={iconButton}>
                        <X aria-hidden />
                    </button>
                ) : null}
            </div>

            <div className="-mx-px -mt-px min-h-0 flex-1 overflow-y-auto overscroll-contain px-px pt-px pb-4 [scrollbar-width:none]">
                <nav aria-label="Main">
                    <div ref={track} className="group/nav relative">
                        <span ref={pill} aria-hidden className={cn('pointer-events-none absolute top-0 left-0 rounded-lg bg-card opacity-0 group-data-glide/nav:opacity-100 group-data-glide/nav:transition-[translate,width,height] group-data-glide/nav:duration-300 group-data-glide/nav:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none!', raise)} />
                        <ul className="grid gap-0.5">
                            {PAGES.map((p) => {
                                const on = page === p.id
                                const Glyph = on ? p.on : p.icon
                                return (
                                    <li key={p.id}>
                                        <button type="button" aria-current={on ? 'page' : undefined} onClick={() => onPage(p.id)} className={row}>
                                            <Glyph aria-hidden />
                                            {p.label}
                                            <span className={count}>{counts[p.id]}</span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </nav>

                {[
                    { label: 'Shooting next', list: next },
                    { label: 'In production', list: making },
                ].map((g) =>
                    g.list.length ? (
                        <section key={g.label} aria-label={g.label} className="mt-4">
                            <Heading>{g.label}</Heading>
                            <ul className="grid gap-0.5">
                                {g.list.slice(0, 4).map((t) => (
                                    <li key={t.id}>
                                        <button type="button" aria-haspopup="dialog" onClick={() => (openFilm(t.id), onClose?.())} className={cn('flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start transition-colors duration-150 hover:bg-foreground/[0.045]', insetFocus)}>
                                            <Photo film={t} className="size-8 shrink-0 rounded-lg" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-[13px] leading-[17px]">{t.title}</span>
                                                <span className="block truncate text-[12px] leading-4 text-(--quiet) tabular-nums">{countdown(t)}</span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null
                )}

                <section aria-label="Producers" className="mt-4">
                    <Heading>Producers</Heading>
                    <ul className="grid gap-0.5">
                        {PRODUCER_IDS.map((id) => (
                            <li key={id}>
                                <button type="button" aria-pressed={producer === id} onClick={() => onProducer(producer === id ? 'all' : id)} className={cn(row, 'aria-pressed:bg-foreground/[0.07] aria-pressed:font-medium aria-pressed:text-foreground')}>
                                    <Face person={PRODUCERS[id]} className="-mx-0.5 size-5" />
                                    <span className="truncate">{PRODUCERS[id].name}</span>
                                    <span className={count}>{producer === id ? <X aria-label="Showing only theirs" className="size-3.5" /> : films.filter((t) => t.producer === id && isOpen(t)).length}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <Menu>
                <MenuTrigger aria-label={`${PRODUCERS[ME].name}, your menu`} className={cn('mb-2 flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start transition-colors duration-150 hover:bg-foreground/[0.045] data-open:bg-foreground/[0.06]', insetFocus)}>
                    <Face person={PRODUCERS[ME]} className="size-7" />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{PRODUCERS[ME].name}</span>
                    <ChevronsUpDown aria-hidden className="size-4 text-muted-foreground" />
                </MenuTrigger>
                <MenuContent side="top" align="start" sideOffset={6} className={cn(popup, 'w-[216px]')}>
                    <MenuItem onSelect={() => onProducer(producer === ME ? 'all' : ME)} className={menuItem} style={nth(0)}>
                        <User aria-hidden />
                        {producer === ME ? 'Show everyone’s films' : `Show only my ${plural(films.filter((t) => t.producer === ME).length, 'film')}`}
                    </MenuItem>
                    <MenuItem onSelect={() => setTheme(!document.documentElement.classList.contains('dark'))} className={menuItem} style={nth(1)}>
                        <Moon aria-hidden />
                        Switch light and dark
                    </MenuItem>
                </MenuContent>
            </Menu>
        </div>
    )
}
