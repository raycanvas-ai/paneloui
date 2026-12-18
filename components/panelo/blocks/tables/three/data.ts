/* -------------------------------------------------------------------------- */
/*  Audit log data: who changed what in a store, and when. The first page is   */
/*  the newest fifteen changes, written out; the rest are drawn from a seeded  */
/*  generator, so the page renders the same on the server and in the browser.  */
/*  Times are wall-clock (a day offset and seconds since midnight), never      */
/*  epoch, so no time zone can shift them between server and client.          */
/* -------------------------------------------------------------------------- */

export type Kind = 'order' | 'product' | 'user' | 'customer' | 'role' | 'app' | 'theme' | 'discount'
export type AuthorId = 'jason' | 'amelia' | 'bruno' | 'jack'
export type Verb = 'marked as' | 'updated with' | 'moved to'

export type Activity = {
    id: string
    kind: Kind
    /** The record's name: `#1213` for an order, the title for anything else. */
    name: string
    verb: Verb
    value: string
    author: AuthorId
    /** Days before today (0 is today). */
    day: number
    /** Seconds since midnight. */
    secs: number
}

export const KINDS: { id: Kind; label: string; plural: string }[] = [
    { id: 'order', label: 'Order', plural: 'Orders' },
    { id: 'product', label: 'Product', plural: 'Products' },
    { id: 'customer', label: 'Customer', plural: 'Customers' },
    { id: 'user', label: 'User', plural: 'Users' },
    { id: 'role', label: 'Role preset', plural: 'Role presets' },
    { id: 'app', label: 'App', plural: 'Apps' },
    { id: 'theme', label: 'Theme', plural: 'Themes' },
    { id: 'discount', label: 'Discount', plural: 'Discounts' },
]
export const kindOf = (id: Kind) => KINDS.find((k) => k.id === id)!

export const AUTHORS: Record<AuthorId, { name: string; avatar: string }> = {
    jason: { name: 'Jason Shatam', avatar: '/avatars/jaydon-aminoff.webp' },
    amelia: { name: 'Amelia Smith', avatar: '/avatars/livia-saris.webp' },
    bruno: { name: 'Bruno Matos', avatar: '/avatars/michael-ekstrom.webp' },
    jack: { name: 'Jack Bowlie', avatar: '/avatars/john-clarkson.webp' },
}
export const AUTHOR_IDS = Object.keys(AUTHORS) as AuthorId[]

export type RangeId = 'today' | '7d' | '30d' | 'all'
export const RANGES: { id: RangeId; label: string; days: number }[] = [
    { id: 'today', label: 'Today', days: 1 },
    { id: '7d', label: 'Last 7 days', days: 7 },
    { id: '30d', label: 'Last 30 days', days: 30 },
    { id: 'all', label: 'All time', days: Infinity },
]

/** What a change means, for its chip: done or live, undone or gone, or just a change. */
const GOOD = new Set(['Fulfilled', 'Paid', 'Active', 'Published', 'Installed', 'Added'])
const BAD = new Set(['Refunded', 'Cancelled', 'Removed', 'Deactivated', 'Expired'])
export type Tone = 'good' | 'bad' | 'neutral'
export const toneOf = (value: string): Tone => (GOOD.has(value) ? 'good' : BAD.has(value) ? 'bad' : 'neutral')

/* --------------------------------- Format --------------------------------- */

/** Today in this demo: Thursday 11 December 2025. */
const TODAY = Date.UTC(2025, 11, 11)
/** Formatted in UTC, so the server and every browser print the same wall-clock time. Change the locale here. */
const DATE = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: '2-digit', day: '2-digit', year: 'numeric' })
const TIME = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
const instant = (a: Pick<Activity, 'day' | 'secs'>) => TODAY - a.day * 86_400_000 + a.secs * 1000

export const dateOf = (a: Pick<Activity, 'day' | 'secs'>) => DATE.format(instant(a))
export const timeOf = (a: Pick<Activity, 'day' | 'secs'>) => TIME.format(instant(a))
/** Newer is bigger. */
export const sortKey = (a: Activity) => -a.day * 86_400 + a.secs

/** `Order #1213`, or `Product “Essential Hoodie”`. */
export const subjectOf = (a: Pick<Activity, 'kind' | 'name'>) => (a.kind === 'order' ? `Order ${a.name}` : `${kindOf(a.kind).label} “${a.name}”`)
/** One key per record, shared by its rows and its tab. */
export const recordKey = (a: Pick<Activity, 'kind' | 'name'>) => `${a.kind}:${a.name}`
export const sentenceOf = (a: Activity) => `${subjectOf(a)} ${a.verb} ${a.value}`

/* ---------------------------------- Rows ---------------------------------- */

const at = (h: number, m: number, s: number) => h * 3600 + m * 60 + s
type Row = [Kind, string, Verb, string, AuthorId, number]

/** Today's newest fifteen, newest first. */
const LATEST: Row[] = [
    ['order', '#1213', 'marked as', 'Fulfilled', 'jason', at(14, 52, 44)],
    ['product', 'Essential Hoodie', 'marked as', 'Active', 'amelia', at(14, 42, 9)],
    ['user', 'Jack Bowlie', 'updated with', 'New permissions', 'bruno', at(14, 12, 44)],
    ['order', '#1382', 'marked as', 'Refunded', 'jason', at(13, 12, 33)],
    ['user', 'Dimas Putra', 'updated with', 'New permissions', 'jack', at(13, 12, 21)],
    ['product', 'Summer T-Shirt', 'updated with', 'New variant', 'amelia', at(12, 12, 44)],
    ['customer', 'Michael Tan', 'marked as', 'Added', 'bruno', at(11, 12, 10)],
    ['role', 'Support Agent', 'updated with', 'New access rule', 'jason', at(10, 4, 42)],
    ['app', 'Klaviyo', 'marked as', 'Installed', 'jason', at(10, 2, 44)],
    ['customer', 'Aruna Dev', 'updated with', 'New customer tags', 'jack', at(9, 42, 23)],
    ['theme', 'Spring Collection', 'marked as', 'Published', 'amelia', at(9, 40, 44)],
    ['app', 'Stripe Payments', 'marked as', 'Removed', 'jason', at(9, 34, 43)],
    ['order', '#1048', 'moved to', 'Archived', 'bruno', at(9, 20, 32)],
    ['customer', 'Mei Zhao', 'updated with', 'New email', 'bruno', at(9, 14, 44)],
    ['discount', 'SUMMER20', 'marked as', 'Active', 'amelia', at(9, 12, 44)],
]

/**
 * Each kind's life, oldest change first, and the routine change that fills the gaps. A record's rows walk its story in
 * order, so its own tab reads as one history. Records whose first change is on page 1 (Michael Tan, Klaviyo,
 * SUMMER20) get no older rows.
 */
const POOL: Record<Kind, { names: string[]; story: [Verb, string][]; filler: [Verb, string]; weight: number }> = {
    order: {
        names: ['#1213', '#1382', '#1048', '#1190', '#1205', '#1311', '#1342', '#1367', '#1374', '#1401', '#1415', '#1428'],
        story: [['marked as', 'Paid'], ['updated with', 'New shipping address'], ['marked as', 'Fulfilled'], ['updated with', 'New note'], ['moved to', 'Archived']],
        filler: ['updated with', 'New note'],
        weight: 6,
    },
    product: {
        names: ['Essential Hoodie', 'Summer T-Shirt', 'Linen Overshirt', 'Canvas Tote', 'Wool Beanie', 'Relaxed Chino'],
        story: [['marked as', 'Draft'], ['updated with', 'New images'], ['updated with', 'New price'], ['marked as', 'Active'], ['updated with', 'New variant']],
        filler: ['updated with', 'New images'],
        weight: 4,
    },
    customer: {
        names: ['Aruna Dev', 'Mei Zhao', 'Lucas Ford', 'Priya Nair', 'Elena Ruiz'],
        story: [['marked as', 'Added'], ['updated with', 'New email'], ['updated with', 'New address'], ['updated with', 'New customer tags']],
        filler: ['updated with', 'New address'],
        weight: 3,
    },
    user: { names: ['Jack Bowlie', 'Dimas Putra', 'Sara Lind', 'Kofi Mensah'], story: [['marked as', 'Invited'], ['updated with', 'New permissions'], ['marked as', 'Deactivated']], filler: ['updated with', 'New permissions'], weight: 1 },
    role: { names: ['Support Agent', 'Fulfillment Lead', 'Store Manager'], story: [['updated with', 'New permissions'], ['updated with', 'New access rule']], filler: ['updated with', 'New access rule'], weight: 1 },
    app: { names: ['Stripe Payments', 'Mailchimp', 'Gorgias'], story: [['marked as', 'Installed'], ['updated with', 'New permissions'], ['marked as', 'Removed']], filler: ['updated with', 'New permissions'], weight: 1 },
    theme: { names: ['Spring Collection', 'Dawn', 'Studio'], story: [['updated with', 'New section'], ['marked as', 'Published']], filler: ['updated with', 'New section'], weight: 1 },
    discount: { names: ['WELCOME10', 'VIP15'], story: [['marked as', 'Active'], ['updated with', 'New end date'], ['marked as', 'Expired']], filler: ['updated with', 'New end date'], weight: 1 },
}
/** Changes a record doesn't come back from. */
const FINAL = new Set(['Archived', 'Refunded', 'Cancelled', 'Removed', 'Expired', 'Deactivated'])

/** mulberry32: a small seeded generator, so every render draws the same log. */
function seeded(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function generate(): Activity[] {
    const rand = seeded(1213)
    const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
    const bag = (Object.keys(POOL) as Kind[]).flatMap((k) => Array<Kind>(POOL[k].weight).fill(k))
    const authors: AuthorId[] = ['jason', 'jason', 'amelia', 'amelia', 'bruno', 'bruno', 'jack']
    const rows: Activity[] = LATEST.map(([kind, name, verb, value, author, secs], i) => ({ id: `a${i}`, kind, name, verb, value, author, day: 0, secs }))

    // Each day gets its count of changes, spread over working hours; today's earlier ones come before the fifteen above.
    // 145 land inside the last 7 days (the default range), the rest reach back six weeks.
    const perDay = [8, 24, 22, 19, 21, 18, 18, 6, 5, 7, 4, 6, 3, 5, 4, 6, 3, 2, 4, 3, 5, 2, 3, 4, 2, 3, 2, 4, 3, 2, 3, 2, 4, 2, 3]
    perDay.forEach((count, day) => {
        const from = day === 0 ? at(6, 0, 0) : at(7, 30, 0)
        const to = day === 0 ? at(9, 10, 0) : at(19, 30, 0)
        for (let n = 0; n < count; n++) {
            const kind = pick(bag)
            rows.push({ id: `a${rows.length}`, kind, name: pick(POOL[kind].names), verb: 'updated with', value: '', author: pick(authors), day, secs: from + Math.floor(rand() * (to - from)) })
        }
    })

    // Write each record's changes along its story, oldest first. A record on page 1 stops short of that change (or, if
    // it isn't in the story, of any final one); a step that would repeat becomes the routine change instead.
    const drawn = new Map<string, Activity[]>()
    rows.slice(LATEST.length).forEach((a) => drawn.set(recordKey(a), [...(drawn.get(recordKey(a)) ?? []), a]))
    drawn.forEach((list) => {
        const { story, filler } = POOL[list[0].kind]
        const last = rows.slice(0, LATEST.length).find((a) => recordKey(a) === recordKey(list[0]))
        const at = last ? story.findIndex(([, v]) => v === last.value) : -1
        const steps = !last ? story : at >= 0 ? story.slice(0, at) : story.filter(([, v]) => !FINAL.has(v))
        let prev = -1
        list.sort((a, b) => sortKey(a) - sortKey(b)).forEach((a, i) => {
            const step = Math.floor((i * steps.length) / list.length)
            ;[a.verb, a.value] = steps.length && step !== prev ? steps[step] : filler
            prev = step
        })
    })
    return rows.sort((a, b) => sortKey(b) - sortKey(a))
}

export const ACTIVITIES = generate()

/* ----------------------------------- CSV ---------------------------------- */

const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

/** The rows as a CSV file, downloaded. */
export function downloadCsv(rows: Activity[], name = 'audit-log.csv') {
    const lines = [['Activity', 'Author', 'Date', 'Time'], ...rows.map((a) => [sentenceOf(a), AUTHORS[a.author].name, dateOf(a), timeOf(a)])]
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: name })
    link.click()
    // The click has started the download; nothing else can show this blob.
    setTimeout(() => URL.revokeObjectURL(url), 0)
}
