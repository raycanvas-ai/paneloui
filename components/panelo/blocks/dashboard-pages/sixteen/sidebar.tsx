'use client'

import type { ComponentType, ReactNode, Ref, SVGProps } from 'react'
import { ChevronDown, ChevronsUpDown, CircleQuestion, PanelLeft, Plus, Search, Sparkles } from '@keyline-icons/react'
import { Bell, BookOpen, Calendar, CalendarDays, CircleCheck, Disc, File, FileText, Folder, Inbox, InboxDot, Layers, Map, NotebookPen, Rocket, Sparkles as SparklesFill, Zap } from '@keyline-icons/react/fill'

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/panelo/ui/collapsible'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/panelo/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/panelo/ui/tooltip'
import { cn } from '@/components/panelo/lib/utils'

import { useWork } from './app'
import { BRAND, focusRing, people, PROJECTS, trial } from './data'
import { Face, FieldnoteMark, GitHubMark, iconButton, outline, SlackMark, tile } from './parts'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

/* ------------------------------- Icon rail -------------------------------- */

const railButton = cn(
    'relative grid size-8 cursor-pointer place-items-center rounded-[9px] text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.94] motion-reduce:transition-none aria-[current=page]:bg-foreground/[0.08] aria-[current=page]:text-foreground [&_svg]:size-[17px]',
    focusRing
)

function RailItem({ label, current, onClick, children, className }: { label: string; current?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
    const shared = { 'aria-label': label, className: cn(railButton, className) }
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {onClick ? (
                    <button type="button" onClick={onClick} {...shared}>
                        {children}
                    </button>
                ) : (
                    <a href={`#${label.toLowerCase().replace(/\W+/g, '-')}`} aria-current={current ? 'page' : undefined} {...shared}>
                        {children}
                    </a>
                )}
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8} className="px-2 py-1 text-[12px]">
                {label}
            </TooltipContent>
        </Tooltip>
    )
}

/** The app switcher on the far edge: spaces up top, help and account at the foot. */
export function IconRail() {
    const { search } = useWork()
    return (
        <nav aria-label="Apps" className="flex h-full w-14 shrink-0 flex-col items-center gap-1 py-2.5">
            <a href="#home" aria-label={`${BRAND} home`} className={cn('mb-3 grid size-8 place-items-center rounded-[9px] text-white shadow-xs', focusRing)} style={{ background: 'var(--wk-accent)' }}>
                <FieldnoteMark className="size-[18px]" />
            </a>
            <RailItem label="Projects" current>
                <Folder />
            </RailItem>
            <RailItem label="Search" onClick={search}>
                <Search />
            </RailItem>
            <span aria-hidden className="my-1 h-px w-3 bg-border" />
            <RailItem label="Assistant">
                <SparklesFill />
            </RailItem>
            <RailItem label="Boards">
                <Layers />
            </RailItem>
            <RailItem label="Docs">
                <BookOpen />
            </RailItem>
            <RailItem label="Integrations">
                <Disc />
            </RailItem>

            <div className="mt-auto flex flex-col items-center gap-1">
                <RailItem label="Help">
                    <CircleQuestion />
                </RailItem>
                <RailItem label="Notifications">
                    <Bell />
                    <span aria-hidden className="absolute end-1.5 top-1.5 size-[7px] rounded-full ring-2 ring-background" style={{ background: 'var(--wk-accent)' }} />
                </RailItem>
                <RailItem label="What's new" className="mt-2 size-9 ring-1 ring-border">
                    <Rocket />
                </RailItem>
                <RailItem label="Your profile" className="mt-2 size-9">
                    <Face person={people.me} className="size-7 text-[28px]" />
                </RailItem>
            </div>
        </nav>
    )
}

/* ----------------------------- Projects panel ----------------------------- */

const row = cn(
    'relative flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-[13.5px] text-foreground/80 transition-[background-color,color] duration-150 hover:bg-foreground/[0.05] hover:text-foreground aria-[current=page]:bg-foreground/[0.07] aria-[current=page]:font-medium aria-[current=page]:text-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground [&>svg]:transition-colors aria-[current=page]:[&>svg]:text-(--wk-accent)',
    focusRing
)
const groupLabel = 'text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase'
const fold = 'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-ending-style:duration-200 data-starting-style:h-0 motion-reduce:transition-none'

/** A count beside a nav row: plain, or an accent pill when it is unread and waiting on you. */
function Badge({ children, unread }: { children: ReactNode; unread?: boolean }) {
    return unread ? (
        <span className="ms-auto grid h-[18px] min-w-[18px] place-items-center rounded-full px-1.5 text-[11px] font-semibold text-white tabular-nums" style={{ background: 'var(--wk-accent)' }}>
            {children}
            <span className="sr-only"> unread</span>
        </span>
    ) : (
        <span className="ms-auto text-[12px] font-medium text-muted-foreground tabular-nums">{children}</span>
    )
}

const sections: { label: string; icon: Icon; count?: number }[] = [
    { label: 'Issues', icon: CircleCheck, count: 15 },
    { label: 'Sprints', icon: Calendar },
    { label: 'Roadmap', icon: Map },
    { label: 'Docs', icon: FileText },
    { label: 'Triage', icon: InboxDot, count: 3 },
]

const slug = (text: string) => `#${text.toLowerCase().replace(/\W+/g, '-')}`

/** The workspace switcher, your places, projects folding open to their sections, and the try-out links. */
export function ProjectsPanel({ onHide, hideLabel = 'Hide sidebar', hideRef, className, credit = true }: { onHide: () => void; hideLabel?: string; hideRef?: Ref<HTMLButtonElement>; className?: string; credit?: boolean }) {
    const { items, newIssue, invite } = useWork()
    const open = items.filter((i) => i.mine.includes('assigned') && i.status !== 'done').length

    const nav: { label: string; icon: Icon; badge?: ReactNode; current?: boolean }[] = [
        { label: 'Inbox', icon: Inbox, badge: <Badge unread>3</Badge> },
        { label: 'My week', icon: CalendarDays, badge: <Badge>{open}</Badge>, current: true },
        { label: 'Drafts', icon: File, badge: <Badge>2</Badge> },
        { label: 'Notes', icon: NotebookPen },
    ]

    return (
        <nav aria-label="Workspace" className={cn('flex h-full min-h-0 w-[214px] flex-col', className)}>
            <div className="flex h-[52px] shrink-0 items-center gap-1 px-2.5">
                <DropdownMenu>
                    <DropdownMenuTrigger className={cn('flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-start transition-colors duration-150 hover:bg-foreground/[0.05] aria-expanded:bg-foreground/[0.05]', focusRing)}>
                        <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg text-white shadow-xs" style={{ background: 'var(--wk-accent)' }}>
                            <FieldnoteMark className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14px] leading-[18px] font-semibold tracking-[-0.01em]">{BRAND}</span>
                            <span className="block truncate text-[11.5px] leading-4 text-muted-foreground">8 members</span>
                        </span>
                        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                        <span className="sr-only">Switch workspace</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56">
                        <DropdownMenuLabel className="text-[12px] text-muted-foreground">Workspaces</DropdownMenuLabel>
                        <DropdownMenuRadioGroup value="fieldnote">
                            <DropdownMenuRadioItem value="fieldnote" closeOnSelect>
                                {BRAND}
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="side" closeOnSelect>
                                Side projects
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={invite}>Invite people</DropdownMenuItem>
                        <DropdownMenuItem>Workspace settings</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <button ref={hideRef} type="button" aria-label={hideLabel} onClick={onHide} className={iconButton}>
                    <PanelLeft aria-hidden />
                </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2.5 pb-3 [scrollbar-width:none]">
                <button type="button" onClick={() => newIssue()} aria-haspopup="dialog" className={cn(outline, 'h-[34px] w-full justify-start gap-2 px-2.5 text-[13.5px] [&_svg]:text-foreground')}>
                    <Plus aria-hidden />
                    New issue
                    <kbd className="ms-auto rounded-[5px] px-1.5 font-sans text-[11px] font-medium text-muted-foreground ring-1 ring-border">C</kbd>
                </button>

                <ul className="mt-3 flex flex-col gap-0.5">
                    {nav.map(({ label, icon: Glyph, badge, current }) => (
                        <li key={label}>
                            <a href={slug(label)} aria-current={current ? 'page' : undefined} className={row}>
                                <Glyph aria-hidden />
                                {label}
                                {badge}
                            </a>
                        </li>
                    ))}
                </ul>

                <Collapsible defaultOpen className="mt-5 flex flex-col">
                    <div className="flex h-7 items-center justify-between ps-2">
                        <h3 className={groupLabel}>Projects</h3>
                        <CollapsibleTrigger aria-label="Show or hide projects" className={cn(iconButton, 'size-6 rounded-md data-closed:[&_svg]:-rotate-90 [&_svg]:size-3.5 [&_svg]:transition-transform [&_svg]:duration-250 [&_svg]:ease-[cubic-bezier(0.23,1,0.32,1)]')}>
                            <ChevronDown aria-hidden />
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent className={fold}>
                        <ul className="flex flex-col gap-0.5 pt-1">
                            {PROJECTS.map((project, i) => (
                                <li key={project}>
                                    <Collapsible defaultOpen={i === 0}>
                                        <CollapsibleTrigger className={cn(row, 'group/project pe-1.5')}>
                                            <span aria-hidden className="grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-foreground/[0.07] text-[10px] font-semibold text-foreground/80 ring-1 ring-border/60">
                                                {project[0]}
                                            </span>
                                            <span className="truncate">{project}</span>
                                            <ChevronDown aria-hidden className="ms-auto size-3.5 text-muted-foreground opacity-0 transition-[opacity,rotate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/project:opacity-100 group-focus-visible/project:opacity-100 group-data-closed/project:-rotate-90" />
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className={fold}>
                                            {/* A tree: one hairline down the left, a short elbow into each section. */}
                                            <ul className="relative ms-[17px] flex flex-col gap-px ps-3 pt-0.5 pb-1 before:absolute before:start-0 before:top-0 before:bottom-[19px] before:w-px before:bg-border">
                                                {sections.map(({ label, icon: Glyph, count }) => (
                                                    <li key={label} className="relative before:absolute before:-start-3 before:top-1/2 before:h-px before:w-2 before:bg-border">
                                                        <a href={slug(`${project} ${label}`)} className={cn(row, 'h-[30px] gap-2 text-[13px]')}>
                                                            <Glyph aria-hidden />
                                                            {label}
                                                            {count ? <Badge>{count}</Badge> : null}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CollapsibleContent>
                                    </Collapsible>
                                </li>
                            ))}
                        </ul>
                    </CollapsibleContent>
                </Collapsible>

                <div className="mt-auto pt-8">
                    <h3 className={cn(groupLabel, 'ps-2')}>Get started</h3>
                    <ul className="mt-1.5 flex flex-col gap-0.5">
                        <li>
                            <a href="#github" className={row}>
                                <GitHubMark className="!text-foreground" />
                                Connect GitHub
                            </a>
                        </li>
                        <li>
                            <a href="#slack" className={row}>
                                <SlackMark />
                                Connect Slack
                            </a>
                        </li>
                        <li>
                            <a href="#assistant" className={row}>
                                <Sparkles className="!text-foreground" aria-hidden />
                                Ask {BRAND} AI
                            </a>
                        </li>
                    </ul>

                    <TrialCard />
                    {/* MIT credit: pass credit={false} to remove. */}
                    {credit ? (
                        <a href='https://www.paneloui.com/?ref=built-with' target='_blank' rel='noopener' className='mt-2 block w-fit rounded px-2 py-1 text-[11px] leading-4 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'>
                            Built with Panelo
                        </a>
                    ) : null}
                </div>
            </div>
        </nav>
    )
}

function TrialCard() {
    const used = (trial.of - trial.daysLeft) / trial.of
    return (
        <section aria-label="Trial" className={cn(tile, 'mt-3 p-3')}>
            <div className="flex items-center gap-2">
                <Zap className="size-3.5 shrink-0" style={{ color: 'var(--wk-accent)' }} aria-hidden />
                <p className="flex-1 text-[13px] font-medium">{trial.daysLeft} days left on Pro</p>
            </div>
            <div role="progressbar" aria-label="Trial used" aria-valuenow={Math.round(used * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-2.5 flex h-1 gap-0.5 overflow-hidden rounded-full">
                <span className="rounded-full" style={{ width: `${used * 100}%`, background: 'var(--wk-accent)' }} />
                <span className="flex-1 rounded-full bg-foreground/15" />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[12px]">
                <span className="text-muted-foreground">Keep your history</span>
                <a href="#upgrade" className={cn('rounded font-semibold transition-colors hover:text-(--wk-accent)', focusRing)}>
                    Upgrade
                </a>
            </div>
        </section>
    )
}
