'use client'

import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Moon, Sun } from '@keyline-icons/react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/panelo/ui/avatar'
import { cn } from '@/components/panelo/lib/utils'

import { focusRing, initials, KINDS, type Kind, type Person, solid, type Tone } from './data'

/* -------------------------------------------------------------------------- */
/*  The page kit: one class or part per job, shared by every panel, so the     */
/*  buttons, pills and faces read the same everywhere.                         */
/* -------------------------------------------------------------------------- */

/** Outline button: hairline ring, raised a touch, presses in. */
export const outline = cn(
    'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap text-foreground shadow-xs ring-1 ring-border transition-[background-color,scale] duration-150 ease-out hover:bg-foreground/[0.04] active:scale-[0.97] motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
    focusRing
)
/** The one filled button per surface: ink on paper, so it flips with the theme. */
export const primary = cn(
    'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 text-[13px] font-medium whitespace-nowrap text-background shadow-xs transition-[opacity,scale] duration-150 ease-out hover:opacity-90 active:scale-[0.97] motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0',
    focusRing
)
/** Square icon button for toolbars. */
export const iconButton = cn(
    'grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.95] motion-reduce:transition-none [&_svg]:size-4',
    focusRing
)
/** A card on the page: hairline ring, no shadow; the page is flat and the lines do the work. */
export const panel = 'rounded-xl bg-card ring-1 ring-border/70'
/** A quiet inset tile (profile facts, the trial card). */
export const tile = 'rounded-[10px] bg-foreground/[0.035] ring-1 ring-border/50'
export const sectionTitle = 'text-[15px] leading-5 font-semibold tracking-[-0.01em]'

/** Diagonal hairlines for a meter's empty room. Mixed from the foreground, so it reads in light and dark. */
export const hatch: CSSProperties = {
    backgroundImage: 'repeating-linear-gradient(135deg, color-mix(in oklab, var(--foreground) 9%, transparent) 0 1px, transparent 1px 7px)',
}

/** A person's face: their photo, or initials on their tone. */
export function Face({ person, className }: { person: Person; className?: string }) {
    return (
        <Avatar className={cn('size-6 after:hidden', className)}>
            {person.avatar ? <AvatarImage src={person.avatar} alt="" className="object-cover" /> : null}
            <AvatarFallback
                className="text-[0.42em] font-semibold"
                style={{ background: `color-mix(in oklab, var(--tone-${person.hue}-solid) 18%, var(--card))`, color: `color-mix(in oklab, var(--tone-${person.hue}-solid) 55%, var(--foreground))` }}>
                {person.short === 'You' ? initials(person.name) : person.short[0].toUpperCase()}
            </AvatarFallback>
        </Avatar>
    )
}

/** Overlapping faces, each cut out of the surface behind it, with the names for screen readers. */
export function FaceStack({ list, size = 'size-5', className }: { list: Person[]; size?: string; className?: string }) {
    return (
        <span className={cn('flex shrink-0 items-center', className)}>
            <span className="sr-only">{list.map((p) => p.name).join(', ')}</span>
            {list.map((p, i) => (
                <Face key={p.id} person={p} className={cn(size, 'text-[22px] ring-2 ring-card', i > 0 && '-ms-1.5')} />
            ))}
        </span>
    )
}

/**
 * A status ring: eight dashes, the share `value` lit in the status tone, the count in the middle.
 * The dashes are drawn as arcs so the gaps stay even at any size.
 */
export function Ring({ count, value, tone, className }: { count: number; value: number; tone: Tone; className?: string }) {
    const r = 12.5
    const c = 2 * Math.PI * r
    const dash = c / 8
    const lit = Math.round(value * 8)
    return (
        <span className={cn('relative grid size-8 shrink-0 place-items-center', className)}>
            <svg viewBox="0 0 32 32" className="absolute inset-0 size-full -rotate-90" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                    <circle
                        key={i}
                        cx="16"
                        cy="16"
                        r={r}
                        fill="none"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeDasharray={`${dash - 4.2} ${c}`}
                        strokeDashoffset={-i * dash - 2.1}
                        style={{ stroke: i >= lit ? 'color-mix(in oklab, var(--foreground) 20%, var(--card))' : tone === 'neutral' ? 'color-mix(in oklab, var(--foreground) 80%, var(--card))' : solid(tone) }}
                    />
                ))}
            </svg>
            <span className="relative text-[12.5px] leading-none font-semibold tabular-nums">{count}</span>
        </span>
    )
}

/** Pill ink per kind: a faint wash of the kind's tone and its ink, mixed toward the text colour so it clears 4.5:1 in light and dark. */
const pillInk: Record<Kind, string> = {
    assigned: 'bg-[color-mix(in_oklab,var(--wk-accent)_13%,transparent)] text-[color-mix(in_oklab,var(--wk-accent)_62%,var(--foreground))]',
    comment: 'bg-foreground/[0.07] text-muted-foreground',
    done: 'bg-tone-green-bg text-tone-green-fg dark:text-[color-mix(in_oklab,var(--tone-green-solid)_80%,white)]',
    risk: 'bg-destructive/10 text-destructive dark:bg-destructive/15',
}

/** A status pill: dot and label on a faint wash of the kind's tone. */
export function KindPill({ kind, className }: { kind: Kind; className?: string }) {
    const { label, tone } = KINDS[kind]
    return (
        <span className={cn('inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-2 text-[12px] leading-4 font-medium whitespace-nowrap', pillInk[kind], className)}>
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: tone === 'neutral' ? 'currentColor' : solid(tone) }} />
            {label}
        </span>
    )
}

/** Count badge for a nav row. */
export function Count({ children, className }: { children: ReactNode; className?: string }) {
    return <span className={cn('ms-auto text-[12px] font-medium text-muted-foreground tabular-nums', className)}>{children}</span>
}

/* ------------------------------ Theme toggle ------------------------------ */

// The page's light/dark switch: the `dark` class on <html>, remembered in localStorage, and kept in step with any
// other switch on the page (a MutationObserver), so it agrees with the app around it. In your app, call your theme
// library's setter (next-themes' `setTheme`) from `flip` instead.
const THEME_KEY = 'panelo:theme'
const subscribe = (onChange: () => void) => {
    const observer = new MutationObserver(onChange)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
}
const isDark = () => document.documentElement.classList.contains('dark')

const themeIcon = 'absolute size-4 transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
const shown = 'scale-100 opacity-100 blur-0'
const gone = 'scale-[0.25] opacity-0 blur-[4px]'

/**
 * Flip the theme. Every colour on the page changes at once, and with their transitions running the swap smears, so
 * switch them off for one frame (the toggle's own icons excepted, so they still cross-fade), commit, switch back.
 */
export function flipTheme() {
    const dark = isDark()
    const freeze = document.createElement('style')
    freeze.append(document.createTextNode('*:not([data-theme-icon]),*::before,*::after{transition:none!important}'))
    document.head.append(freeze)
    document.documentElement.classList.toggle('dark', !dark)
    document.documentElement.style.colorScheme = dark ? 'light' : 'dark'
    void document.body.offsetHeight
    requestAnimationFrame(() => requestAnimationFrame(() => freeze.remove()))
    try {
        localStorage.setItem(THEME_KEY, dark ? 'light' : 'dark')
    } catch {
        // Private mode: the switch still works for this visit.
    }
}

export function ThemeToggle({ className }: { className?: string }) {
    const dark = useSyncExternalStore(subscribe, isDark, () => false)
    return (
        <button type="button" aria-label="Dark theme" aria-pressed={dark} onClick={flipTheme} className={cn(outline, 'relative w-8 px-0', className)}>
            <Sun data-theme-icon aria-hidden className={cn(themeIcon, dark ? gone : shown)} />
            <Moon data-theme-icon aria-hidden className={cn(themeIcon, dark ? shown : gone)} />
        </button>
    )
}

/* ------------------------------ Brand marks ------------------------------- */
/* Logos keep their own colours: they depict a fixed brand, not the theme.    */

/** Fieldnote's mark: three lines of a note, the last one short. */
export function FieldnoteMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className={className}>
            <path d="M5.5 6h9M5.5 10h9M5.5 14h5" />
        </svg>
    )
}

export function GitHubMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
        </svg>
    )
}

export function SlackMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" aria-hidden className={className}>
            <path fill="#E01E5A" d="M3.36 10.1a1.68 1.68 0 1 1-1.68-1.68h1.68zm.85 0a1.68 1.68 0 1 1 3.36 0v4.21a1.68 1.68 0 1 1-3.36 0z" />
            <path fill="#36C5F0" d="M5.89 3.36a1.68 1.68 0 1 1 1.68-1.68v1.68zm0 .85a1.68 1.68 0 1 1 0 3.36H1.68a1.68 1.68 0 1 1 0-3.36z" />
            <path fill="#2EB67D" d="M12.64 5.89a1.68 1.68 0 1 1 1.68 1.68h-1.68zm-.85 0a1.68 1.68 0 1 1-3.36 0V1.68a1.68 1.68 0 1 1 3.36 0z" />
            <path fill="#ECB22E" d="M10.11 12.64a1.68 1.68 0 1 1-1.68 1.68v-1.68zm0-.85a1.68 1.68 0 1 1 0-3.36h4.21a1.68 1.68 0 1 1 0 3.36z" />
        </svg>
    )
}
