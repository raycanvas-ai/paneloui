/* -------------------------------------------------------------------------- */
/*  My week (dashboard-pages/sixteen): sample data. One person's week at       */
/*  Fieldnote, a notes app team, so every number on the page comes from the    */
/*  rows below. Today in the demo is Tuesday 10 November.                      */
/* -------------------------------------------------------------------------- */

export const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export const BRAND = 'Fieldnote'

/**
 * The page's palette: one accent and four meanings. `accent` is the brand (in progress, selected, at goal),
 * `soft` its quieter step, then green for shipped, amber for waiting, red for risk and neutral for everything else.
 * Change `--wk-accent` on the root (see index.tsx) and the whole page re-themes.
 */
export type Tone = 'accent' | 'soft' | 'green' | 'amber' | 'red' | 'neutral'

export const solid = (tone: Tone) =>
    ({
        accent: 'var(--wk-accent)',
        soft: 'color-mix(in oklab, var(--wk-accent) 42%, var(--card))',
        green: 'var(--tone-green-solid)',
        amber: 'var(--tone-orange-solid)',
        red: 'var(--destructive)',
        neutral: 'color-mix(in oklab, var(--foreground) 26%, var(--card))',
    })[tone]

/** People keep a hue of their own for their initials: identity, not meaning, so it stays a faint tint. */
export type Hue = 'blue' | 'green' | 'violet' | 'orange' | 'cyan' | 'yellow'
export type Person = { id: string; name: string; short: string; role: string; avatar?: string; hue: Hue }

export const people: Record<string, Person> = {
    me: { id: 'me', name: 'Michael Ekström', short: 'You', role: 'Product lead', avatar: '/avatars/michael-ekstrom.webp', hue: 'blue' },
    elias: { id: 'elias', name: 'Elias Brandt', short: 'Elias', role: 'Design engineer', avatar: '/avatars/jaydon-aminoff.webp', hue: 'blue' },
    noor: { id: 'noor', name: 'Noor Haddad', short: 'Noor', role: 'iOS engineer', hue: 'green' },
    theo: { id: 'theo', name: 'Theo Lindqvist', short: 'Theo', role: 'Backend engineer', hue: 'violet' },
    ines: { id: 'ines', name: 'Inês Duarte', short: 'Inês', role: 'Product designer', hue: 'blue' },
    kenji: { id: 'kenji', name: 'Kenji Mori', short: 'Kenji', role: 'Sync engineer', hue: 'orange' },
    ravi: { id: 'ravi', name: 'Ravi Kapoor', short: 'Ravi', role: 'Recruiting', avatar: '/avatars/john-clarkson.webp', hue: 'cyan' },
    lena: { id: 'lena', name: 'Lena Fischer', short: 'Lena', role: 'Growth', avatar: '/avatars/maria-lubin.webp', hue: 'yellow' },
    kianna: { id: 'kianna', name: 'Kianna Vaccaro', short: 'Kianna', role: 'Support lead', avatar: '/avatars/kianna-vaccaro.webp', hue: 'violet' },
    ann: { id: 'ann', name: 'Ann Press', short: 'Ann', role: 'QA', avatar: '/avatars/ann-press.webp', hue: 'orange' },
}

/** Who has this page open right now: the faces beside Live. */
export const viewers = [people.kianna, people.ravi, people.ann]

export const initials = (name: string) =>
    name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

/* --------------------------------- Statuses -------------------------------- */

export type StatusId = 'backlog' | 'todo' | 'doing' | 'done'
export type Status = { id: StatusId; label: string; tone: Tone }

export const STATUSES: Status[] = [
    { id: 'backlog', label: 'Backlog', tone: 'neutral' },
    { id: 'todo', label: 'Up next', tone: 'amber' },
    { id: 'doing', label: 'In progress', tone: 'accent' },
    { id: 'done', label: 'Shipped', tone: 'green' },
]

/* ---------------------------------- Issues --------------------------------- */

export const PROJECTS = ['iOS app', 'Sync engine', 'Launch 3.0'] as const
export type Project = (typeof PROJECTS)[number]

export type Relation = 'assigned' | 'created' | 'subscribed'
export type Item = {
    id: string
    title: string
    status: StatusId
    project: Project
    due: string
    assignee: string
    /** How this issue relates to you: the On me, Opened by me and Watching tabs. */
    mine: Relation[]
    /** Share of the issue's sub-tasks done, for the ring on each row. */
    progress: number
}

export const seedItems: Item[] = [
    // On you.
    { id: 'FN-46', title: 'Offline banner copy', status: 'backlog', project: 'iOS app', due: '12 Nov', assignee: 'me', mine: ['assigned', 'created'], progress: 0 },
    { id: 'FN-47', title: 'Keyboard support in the tag picker', status: 'backlog', project: 'iOS app', due: '18 Nov', assignee: 'me', mine: ['assigned'], progress: 0 },
    { id: 'FN-50', title: 'Retire the legacy share sheet', status: 'todo', project: 'iOS app', due: '14 Nov', assignee: 'me', mine: ['assigned', 'created'], progress: 0 },
    { id: 'FN-41', title: 'Empty inbox illustration', status: 'doing', project: 'iOS app', due: 'Today', assignee: 'me', mine: ['assigned', 'subscribed'], progress: 0.4 },
    { id: 'FN-44', title: 'Export notes as Markdown', status: 'doing', project: 'Sync engine', due: 'Today', assignee: 'me', mine: ['assigned', 'created'], progress: 0.75 },
    { id: 'FN-45', title: 'Rank search results by recency', status: 'doing', project: 'Sync engine', due: '13 Nov', assignee: 'me', mine: ['assigned', 'subscribed'], progress: 0.5 },
    { id: 'FN-29', title: 'Dark mode for home-screen widgets', status: 'done', project: 'iOS app', due: '6 Nov', assignee: 'me', mine: ['assigned'], progress: 1 },
    { id: 'FN-31', title: 'Audit guest access', status: 'done', project: 'Sync engine', due: '9 Nov', assignee: 'me', mine: ['assigned', 'created'], progress: 1 },
    { id: 'FN-33', title: 'Shortcut cheat sheet', status: 'done', project: 'iOS app', due: '9 Nov', assignee: 'me', mine: ['assigned', 'created'], progress: 1 },
    { id: 'FN-52', title: 'Pin notes to the sidebar', status: 'done', project: 'iOS app', due: '7 Nov', assignee: 'me', mine: ['assigned', 'subscribed'], progress: 1 },
    // Someone else's, that you opened or watch.
    { id: 'FN-39', title: 'Loading states while syncing', status: 'doing', project: 'Sync engine', due: '12 Nov', assignee: 'kenji', mine: ['created', 'subscribed'], progress: 0.6 },
    { id: 'FN-27', title: 'Hiring loop for the iOS team', status: 'done', project: 'Launch 3.0', due: '9 Nov', assignee: 'ravi', mine: ['subscribed'], progress: 1 },
    { id: 'FN-36', title: 'Q4 retention goal', status: 'todo', project: 'Launch 3.0', due: '14 Nov', assignee: 'lena', mine: ['subscribed'], progress: 0 },
]

/** The tab an issue lives in, so "open" can take you there: yours first, then the ones you opened, then watched. */
export const relationOf = (item: Item): Relation => (item.mine.includes('assigned') ? 'assigned' : item.mine.includes('created') ? 'created' : 'subscribed')

/* -------------------------------- Capacity --------------------------------- */

export type CycleId = 'current' | 'previous'
/** A working day of the sprint: team hours spent, and hours booked but not yet spent. Each day holds 24 team hours. */
export type SprintDay = { day: string; date: string; spent: number; booked: number; today?: boolean }
export const DAY_HOURS = 24

export const CYCLES: { id: CycleId; label: string; name: string; left: string; days: SprintDay[] }[] = [
    {
        id: 'current',
        label: 'This sprint',
        name: 'Sprint 22',
        left: 'ends Mon 16 Nov',
        days: [
            { day: 'T', date: 'Tue 3 Nov', spent: 18, booked: 0 },
            { day: 'W', date: 'Wed 4 Nov', spent: 22, booked: 0 },
            { day: 'T', date: 'Thu 5 Nov', spent: 20, booked: 0 },
            { day: 'F', date: 'Fri 6 Nov', spent: 24, booked: 0 },
            { day: 'M', date: 'Mon 9 Nov', spent: 19, booked: 0 },
            { day: 'T', date: 'Tue 10 Nov', spent: 17, booked: 4, today: true },
            { day: 'W', date: 'Wed 11 Nov', spent: 0, booked: 20 },
            { day: 'T', date: 'Thu 12 Nov', spent: 0, booked: 18 },
            { day: 'F', date: 'Fri 13 Nov', spent: 0, booked: 18 },
            { day: 'M', date: 'Mon 16 Nov', spent: 0, booked: 12 },
        ],
    },
    {
        id: 'previous',
        label: 'Last sprint',
        name: 'Sprint 21',
        left: 'closed Mon 2 Nov',
        days: [
            { day: 'T', date: 'Tue 20 Oct', spent: 18, booked: 3 },
            { day: 'W', date: 'Wed 21 Oct', spent: 20, booked: 2 },
            { day: 'T', date: 'Thu 22 Oct', spent: 19, booked: 3 },
            { day: 'F', date: 'Fri 23 Oct', spent: 21, booked: 2 },
            { day: 'M', date: 'Mon 26 Oct', spent: 17, booked: 4 },
            { day: 'T', date: 'Tue 27 Oct', spent: 19, booked: 2 },
            { day: 'W', date: 'Wed 28 Oct', spent: 18, booked: 3 },
            { day: 'T', date: 'Thu 29 Oct', spent: 20, booked: 3 },
            { day: 'F', date: 'Fri 30 Oct', spent: 17, booked: 3 },
            { day: 'M', date: 'Mon 2 Nov', spent: 17, booked: 3 },
        ],
    },
]

/* --------------------------------- Delivery -------------------------------- */

/** Issues shipped vs. committed this sprint, per person, and the change on last sprint in points. */
export const performance: Record<Project, { person: string; done: number; change: number }[]> = {
    'iOS app': [
        { person: 'noor', done: 19, change: -6 },
        { person: 'theo', done: 65, change: 4 },
        { person: 'ines', done: 87, change: 12 },
        { person: 'kenji', done: 34, change: -3 },
    ],
    'Sync engine': [
        { person: 'noor', done: 52, change: 9 },
        { person: 'theo', done: 41, change: -2 },
        { person: 'ines', done: 73, change: 5 },
        { person: 'kenji', done: 80, change: 14 },
    ],
    'Launch 3.0': [
        { person: 'noor', done: 66, change: 3 },
        { person: 'theo', done: 28, change: -11 },
        { person: 'ines', done: 58, change: 0 },
        { person: 'kenji', done: 71, change: 6 },
    ],
}
export const GOAL = 70

/* --------------------------------- Activity -------------------------------- */

export type Kind = 'assigned' | 'comment' | 'done' | 'risk'
export const KINDS: Record<Kind, { label: string; tone: Tone }> = {
    assigned: { label: 'Handed off', tone: 'accent' },
    comment: { label: 'Reply', tone: 'neutral' },
    done: { label: 'Shipped', tone: 'green' },
    risk: { label: 'At risk', tone: 'red' },
}

export type Activity = {
    id: string
    actor: string
    /** The issue the entry is about, so "Open issue" can take you there. */
    issue: string
    /** The sentence, in parts: plain words between the strong names. */
    parts: { text: string; strong?: boolean }[]
    when: string
    day: 'Today' | 'Yesterday' | 'Earlier'
    project: string
    kind: Kind
    mention?: boolean
    unread?: boolean
}

export const activity: Activity[] = [
    { id: 'a1', actor: 'me', issue: 'FN-39', parts: [{ text: 'You', strong: true }, { text: ' handed ' }, { text: 'FN-39', strong: true }, { text: ' Loading states while syncing to ' }, { text: 'Kenji', strong: true }], when: '5 min ago', day: 'Today', project: 'Sync engine', kind: 'assigned' },
    { id: 'a2', actor: 'theo', issue: 'FN-41', parts: [{ text: 'Theo', strong: true }, { text: ' replied on ' }, { text: 'FN-41', strong: true }, { text: ' Empty inbox illustration' }], when: '32 min ago', day: 'Today', project: 'iOS app', kind: 'comment', mention: true, unread: true },
    { id: 'a3', actor: 'ravi', issue: 'FN-27', parts: [{ text: 'Ravi', strong: true }, { text: ' shipped ' }, { text: 'FN-27', strong: true }, { text: ' Hiring loop for the iOS team' }], when: '1 h ago', day: 'Today', project: 'Launch 3.0', kind: 'done' },
    { id: 'a4', actor: 'lena', issue: 'FN-36', parts: [{ text: 'Lena', strong: true }, { text: ' flagged ' }, { text: 'Q4 retention goal', strong: true }, { text: ' as at risk' }], when: 'Yesterday', day: 'Yesterday', project: 'Launch 3.0', kind: 'risk', unread: true },
    { id: 'a5', actor: 'ines', issue: 'FN-44', parts: [{ text: 'Inês', strong: true }, { text: ' mentioned you on ' }, { text: 'FN-44', strong: true }, { text: ' Export notes as Markdown' }], when: 'Yesterday', day: 'Yesterday', project: 'Sync engine', kind: 'comment', mention: true },
    { id: 'a6', actor: 'noor', issue: 'FN-47', parts: [{ text: 'Noor', strong: true }, { text: ' gave you ' }, { text: 'FN-47', strong: true }, { text: ' Keyboard support in the tag picker' }], when: 'Sun', day: 'Earlier', project: 'iOS app', kind: 'assigned' },
    { id: 'a7', actor: 'theo', issue: 'FN-33', parts: [{ text: 'Theo', strong: true }, { text: ' reviewed ' }, { text: 'FN-33', strong: true }, { text: ' Shortcut cheat sheet' }], when: 'Sun', day: 'Earlier', project: 'iOS app', kind: 'done' },
]

/* ------------------------------- Profile card ------------------------------ */

export const profile = {
    person: people.elias,
    handle: '@elias',
    joined: 'Aug 2026',
    city: 'Berlin',
    localTime: '16:20',
    offset: '+1 h',
    sprint: { name: 'Sprint 22', done: 10, of: 14 },
}

export const upcoming: { id: string; title: string; when: string; soon?: string; icon: 'clock' | 'calendar' | 'people' }[] = [
    { id: 'u1', title: 'Sprint 22 demo', when: 'Today · 3:00 PM', soon: 'in 2 h', icon: 'clock' },
    { id: 'u2', title: 'Design crit with Acme', when: 'Thu 12 Nov · 10:30 AM', icon: 'calendar' },
    { id: 'u3', title: 'Standup', when: 'Weekdays · 9:30 AM', icon: 'people' },
]

export const recap = 'You shipped 4 issues this sprint, most of them in the iOS app. FN-41 and FN-44 are due today, and the Q4 retention goal is at risk: worth a minute at standup.'

/* --------------------------------- Sidebar --------------------------------- */

export const trial = { daysLeft: 7, of: 14 }
