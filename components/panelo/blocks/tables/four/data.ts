/* -------------------------------------------------------------------------- */
/*  A sales team's deals, and everything the page counts from them. Days are   */
/*  offsets from TODAY and print in UTC, so server and browser agree. Swap     */
/*  DEALS, PEOPLE, VIEWS and QUARTER for your own; no figure is typed in.      */
/* -------------------------------------------------------------------------- */

const DAY = 86_400_000
/** Monday 26 October 2026. */
export const TODAY = Date.UTC(2026, 9, 26)

export type StageId = 'lead' | 'qualified' | 'demo' | 'proposal' | 'negotiation' | 'won'
/** `win` is the chance a deal takes when it is moved to the stage. */
export const STAGES: { id: StageId; label: string; win: number }[] = [
    { id: 'lead', label: 'Lead', win: 10 },
    { id: 'qualified', label: 'Qualified', win: 25 },
    { id: 'demo', label: 'Demo', win: 42 },
    { id: 'proposal', label: 'Proposal', win: 58 },
    { id: 'negotiation', label: 'Negotiation', win: 76 },
    { id: 'won', label: 'Won', win: 100 },
]
export const stageOf = (id: StageId) => STAGES.find((s) => s.id === id)!

export type TerritoryId = 'all' | 'americas' | 'emea' | 'apac'
/** Each territory carries its share of the quarter's target. */
export const TERRITORIES: { id: TerritoryId; label: string; target: number }[] = [
    { id: 'all', label: 'All territories', target: 900_000 },
    { id: 'americas', label: 'Americas', target: 420_000 },
    { id: 'emea', label: 'EMEA', target: 330_000 },
    { id: 'apac', label: 'APAC', target: 150_000 },
]
export const territoryOf = (id: TerritoryId) => TERRITORIES.find((t) => t.id === id)!

/** The quarter on the meter, first and last day as offsets from today. */
export const QUARTER = { label: 'Q4', start: -25, end: 66 }

export type PersonId = 'alma' | 'jonas' | 'priya' | 'theo' | 'nina'
export const PEOPLE: Record<PersonId, { name: string; role: string }> = {
    alma: { name: 'Alma Reyes', role: 'Head of sales' },
    jonas: { name: 'Jonas Weber', role: 'Account executive' },
    priya: { name: 'Priya Raman', role: 'Account executive' },
    theo: { name: 'Theo Lindahl', role: 'Account executive' },
    nina: { name: 'Nina Castell', role: 'Sales development' },
}
export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[]
export const ME: PersonId = 'alma'
export const firstName = (id: PersonId) => PEOPLE[id].name.split(' ')[0]
export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

export type StepKind = 'call' | 'email' | 'meeting' | 'demo' | 'doc'
export type Step = { kind: StepKind; text: string; due: number; time?: string }
export type Contact = { name: string; title: string }
export type EntryKind = StepKind | 'note' | 'stage' | 'owner' | 'done' | 'created'
export type Entry = { id: string; kind: EntryKind; text: string; day: number; who: PersonId; note?: string }

export type Deal = {
    id: string
    company: string
    industry: string
    seats: number
    territory: Exclude<TerritoryId, 'all'>
    stage: StageId
    owner: PersonId
    value: number
    win: number
    /** Expected close, or the day it was won. */
    close: number
    /** Days in this stage, and days since anyone touched it. */
    since: number
    touched: number
    /** Touches a week for the last twelve weeks, oldest first. */
    weeks: number[]
    /** What happens next. Null once it's done and nobody has said what follows. */
    step: Step | null
    people: Contact[]
    /** Which drawn mark stands for the company; null shows its initial. */
    mark: number | null
    log: Entry[]
}

/* ---------------------------------- Deals --------------------------------- */

const VERB: Record<StepKind, string> = { call: 'Called', email: 'Emailed', meeting: 'Met with', demo: 'Ran a demo for', doc: 'Sent the paperwork to' }

/** A deal's history so far: the last touch, then each stage it went through, back to the day it was added. */
function historyOf(d: Omit<Deal, 'log'>): Entry[] {
    const at = STAGES.findIndex((s) => s.id === d.stage)
    const kinds: StepKind[] = ['call', 'email', 'meeting']
    const kind = d.stage === 'demo' ? 'demo' : kinds[(d.mark ?? 0) % 3]
    const log: Entry[] = [{ id: `${d.id}-touch`, kind, text: `${VERB[kind]} ${d.people[0].name}`, day: -d.touched, who: d.owner }]
    let day = -Math.max(d.since, d.touched + 1)
    for (let i = at; i > 0; i--) {
        log.push({ id: `${d.id}-${STAGES[i].id}`, kind: 'stage', text: `Moved to ${STAGES[i].label}`, day, who: d.owner })
        day -= 9 + ((d.seats + i * 7) % 11)
    }
    log.push({ id: `${d.id}-created`, kind: 'created', text: 'Added the deal', day, who: 'nina' })
    return log
}

type Row = [
    company: string,
    about: [industry: string, seats: number, territory: Deal['territory']],
    deal: [stage: StageId, owner: PersonId, value: number, win: number],
    days: [close: number, since: number, touched: number],
    weeks: string,
    step: Step | null,
    ...people: Contact[],
]
const step = (kind: StepKind, text: string, due: number, time?: string): Step => ({ kind, text, due, time })
const contact = (name: string, title: string): Contact => ({ name, title })

const ROWS: Row[] = [
    ['Corvane Freight', ['Logistics', 240, 'emea'], ['negotiation', 'jonas', 186_000, 82], [11, 9, 0], '111212233444', step('doc', 'Redlines back from legal', 0), contact('Ines Marchetti', 'VP Operations'), contact('Paul Okafor', 'General Counsel')],
    ['Marrow Health', ['Healthcare', 420, 'americas'], ['proposal', 'priya', 164_500, 58], [32, 12, 2], '001112122233', step('meeting', 'Security review', 2), contact('Dana Whitlock', 'CIO'), contact('Reza Karimi', 'Security Lead')],
    ['Saltgrass Energy', ['Energy', 180, 'americas'], ['demo', 'alma', 142_000, 41], [53, 6, 4], '000101111223', step('demo', 'Technical demo', 3, '14:00'), contact('Marcus Bell', 'Head of Field Ops'), contact('Joy Tan', 'IT Manager')],
    ['Hollis Robotics', ['Manufacturing', 95, 'americas'], ['negotiation', 'theo', 128_000, 76], [18, 14, 1], '122222233443', step('call', 'Pricing call with the CFO', 1), contact('Greta Hollis', 'CFO'), contact('Sam Duarte', 'Plant Director')],
    ['Stonecrop Capital', ['Finance', 60, 'emea'], ['won', 'priya', 118_000, 100], [-6, 6, 6], '122334433211', step('email', 'Send the kickoff invite', 4), contact('Oliver Stone', 'Managing Partner')],
    ['Bluewater Mutual', ['Insurance', 310, 'americas'], ['proposal', 'jonas', 112_400, 62], [25, 19, 9], '111122233310', step('email', 'Send revised proposal', -2), contact('Helen Voss', 'Procurement Lead'), contact('Ade Balogun', 'COO')],
    ['Driftless Hotels', ['Hospitality', 140, 'emea'], ['qualified', 'theo', 96_000, 24], [81, 8, 3], '000000011121', step('call', 'Discovery call', 4), contact('Lena Fischer', 'Group IT')],
    ['Tamarind Pay', ['Fintech', 75, 'apac'], ['demo', 'alma', 88_500, 44], [50, 4, 1], '000111122334', step('demo', 'Demo for the risk team', 0, '16:30'), contact('Wei Jun Lim', 'Head of Risk'), contact('Anika Rao', 'Product Manager')],
    ['Thistle Bio', ['Biotech', 55, 'emea'], ['negotiation', 'priya', 84_000, 71], [5, 21, 14], '112233322100', step('email', 'Chase the order form', -6), contact('Fiona Baird', 'Operations Director')],
    ['Harbour Roasters', ['Retail', 48, 'apac'], ['won', 'theo', 72_000, 100], [-18, 18, 2], '233443222112', step('meeting', 'Onboarding, week two', 3), contact('Tom Ashby', 'Founder')],
    ['Larkfield Schools', ['Education', 600, 'americas'], ['lead', 'alma', 68_000, 10], [120, 5, 5], '000000000012', step('email', 'Intro from Stonecrop', 0), contact('Ruth Ellery', 'Superintendent')],
    ['Latchkey Security', ['Security', 130, 'americas'], ['proposal', 'priya', 66_800, 55], [39, 7, 3], '000011112232', step('meeting', 'Procurement sync', 7), contact('Victor Hale', 'CISO'), contact('Mina Sato', 'Procurement')],
    ['Pinyon Studio', ['Agency', 32, 'americas'], ['qualified', 'jonas', 54_000, 27], [72, 10, 6], '000000101221', step('demo', 'Book the demo', 3), contact('Cleo Park', 'Studio Director')],
    ['Windrow Air', ['Aviation', 210, 'emea'], ['lead', 'theo', 52_500, 10], [130, 16, 11], '000000000110', step('call', 'First call', 2), contact('Henrik Dahl', 'Fleet Manager')],
    ['Quillon Software', ['Software', 85, 'emea'], ['demo', 'nina', 48_000, 38], [57, 17, 12], '000011223110', step('email', 'Follow up on the demo', -4), contact('Marta Nowak', 'Engineering Manager')],
    ['Alder Clinics', ['Healthcare', 70, 'americas'], ['won', 'alma', 46_000, 100], [-11, 11, 4], '112223443221', step('doc', 'Hand over to onboarding', 1), contact('Dr. Neil Abara', 'Clinical Director')],
    ['Cobble Street Homes', ['Property', 65, 'emea'], ['qualified', 'nina', 42_000, 22], [95, 9, 5], '000000001112', step('meeting', 'Map the buying group', 8), contact('Amy Lister', 'Lettings Manager')],
    ['Pennant Sports', ['Media', 40, 'apac'], ['proposal', 'theo', 39_200, 48], [46, 5, 4], '000001112122', step('doc', 'Answer the RFP questions', 4), contact('Kai Morgan', 'Digital Lead')],
    ['Basalt Mining', ['Mining', 120, 'apac'], ['lead', 'jonas', 36_000, 8], [109, 12, 8], '000000000011', step('doc', 'Research the account', 4), contact('Graham Pell', 'Site Manager')],
    ['Fennel Kitchens', ['Food', 30, 'emea'], ['demo', 'jonas', 31_500, 33], [43, 3, 2], '000000011223', step('email', 'Send the demo recording', 1), contact('Sofia Lund', 'Head of Retail')],
    ['Ember Rail', ['Transport', 160, 'emea'], ['qualified', 'nina', 28_000, 18], [88, 15, 11], '000000112100', step('call', 'Confirm the budget', -1), contact('Yusuf Demir', 'Programme Lead')],
    ['Nettle & Co', ['Retail', 18, 'americas'], ['lead', 'nina', 24_400, 5], [77, 1, 1], '000000000001', step('email', 'Reply to the web enquiry', 1), contact('Bea Nettle', 'Owner')],
]

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const DEALS: Deal[] = ROWS.map(([company, [industry, seats, territory], [stage, owner, value, win], [close, since, touched], weeks, next, ...people], mark) => {
    const deal = { id: slug(company), company, industry, seats, territory, stage, owner, value, win, close, since, touched, weeks: [...weeks].map(Number), step: next, people, mark }
    return { ...deal, log: historyOf(deal) }
})

/* --------------------------------- Updates -------------------------------- */

export type Update = { id: string; deal: string; who: string; text: string; when: string; day: number; unread: boolean }
export const UPDATES: Update[] = [
    { id: 'u1', deal: 'corvane-freight', who: 'Ines Marchetti', text: 'sent the redlines to legal', when: '9:12', day: 0, unread: true },
    { id: 'u2', deal: 'tamarind-pay', who: 'Wei Jun Lim', text: 'added two people to today’s demo', when: '8:47', day: 0, unread: true },
    { id: 'u3', deal: 'thistle-bio', who: 'Fiona Baird', text: 'opened the order form, but hasn’t signed', when: '8:05', day: 0, unread: true },
    { id: 'u4', deal: 'hollis-robotics', who: 'Theo Lindahl', text: 'moved the pricing call to tomorrow', when: '17:30', day: -3, unread: true },
    { id: 'u5', deal: 'stonecrop-capital', who: 'Priya Raman', text: 'uploaded the countersigned contract', when: '15:02', day: -6, unread: false },
    { id: 'u6', deal: 'marrow-health', who: 'Dana Whitlock', text: 'asked for the security questionnaire', when: '11:20', day: -6, unread: false },
    { id: 'u7', deal: 'larkfield-schools', who: 'Oliver Stone', text: 'offered an introduction', when: '10:41', day: -7, unread: false },
]

/* --------------------------------- Filters -------------------------------- */

export type Tab = 'all' | 'quarter' | 'overdue' | 'won'
export const TABS: { id: Tab; label: string; short: string }[] = [
    { id: 'all', label: 'All deals', short: 'All' },
    { id: 'quarter', label: 'Closing this quarter', short: 'Closing' },
    { id: 'overdue', label: 'Overdue', short: 'Overdue' },
    { id: 'won', label: 'Won', short: 'Won' },
]

/** What narrows the list. `min` is a value, `idle` is days without a touch. */
export type Filters = { owner: PersonId | null; stage: StageId | null; min: number | null; idle: number | null }
export const NO_FILTERS: Filters = { owner: null, stage: null, min: null, idle: null }
export type View = { id: string; label: string; tab: Tab; filters: Filters }
export const VIEWS: View[] = [
    { id: 'over-100k', label: 'Over $100K', tab: 'all', filters: { ...NO_FILTERS, min: 100_000 } },
    { id: 'gone-quiet', label: 'Quiet for 10 days', tab: 'all', filters: { ...NO_FILTERS, idle: 10 } },
    { id: 'out-for-proposal', label: 'Out for proposal', tab: 'quarter', filters: { ...NO_FILTERS, stage: 'proposal' } },
]

export const isOpen = (d: Deal) => d.stage !== 'won'
export const isOverdue = (d: Deal) => isOpen(d) && d.step !== null && d.step.due < 0
export const inTab = (d: Deal, tab: Tab) => (tab === 'quarter' ? isOpen(d) && d.close <= QUARTER.end : tab === 'overdue' ? isOverdue(d) : tab === 'won' ? !isOpen(d) : true)
export const passes = (d: Deal, f: Filters) => (!f.owner || d.owner === f.owner) && (!f.stage || d.stage === f.stage) && (f.min === null || d.value >= f.min) && (f.idle === null || (isOpen(d) && d.touched >= f.idle))
export const countFilters = (f: Filters) => Object.values(f).filter((v) => v !== null).length

/** The filters in words, for the button that opens them. */
export const describe = (f: Filters) =>
    [f.owner && firstName(f.owner), f.stage && stageOf(f.stage).label, f.min !== null && `Over ${compact(f.min)}`, f.idle !== null && `Quiet ${f.idle}+ days`].filter(Boolean).join(', ')

export type SortKey = 'value' | 'win' | 'close' | 'touched' | 'company'
export type Sort = { key: SortKey; desc: boolean }
export const SORTS: { id: SortKey; label: string; desc: boolean }[] = [
    { id: 'value', label: 'Value', desc: true },
    { id: 'win', label: 'Win chance', desc: true },
    { id: 'close', label: 'Close date', desc: false },
    { id: 'touched', label: 'Last touch', desc: false },
    { id: 'company', label: 'Company', desc: false },
]
export const sortDeals = (deals: Deal[], { key, desc }: Sort) =>
    [...deals].sort((a, b) => (key === 'company' ? a.company.localeCompare(b.company) : a[key] - b[key]) * (desc ? -1 : 1) || b.value - a.value)

export type GroupKey = 'none' | 'stage' | 'owner' | 'month'
export const GROUPS: { id: GroupKey; label: string }[] = [
    { id: 'none', label: 'None' },
    { id: 'stage', label: 'Stage' },
    { id: 'owner', label: 'Owner' },
    { id: 'month', label: 'Close month' },
]
/** Deals in named groups, in the group's own order (the pipeline's, the team's, the calendar's), empty ones left out. */
export function groupDeals(deals: Deal[], by: GroupKey): { id: string; label: string; stage?: StageId; owner?: PersonId; deals: Deal[] }[] {
    if (by === 'none') return [{ id: 'all', label: '', deals }]
    const groups =
        by === 'stage'
            ? [...STAGES].reverse().map((s) => ({ id: s.id, label: s.label, stage: s.id, deals: deals.filter((d) => d.stage === s.id) }))
            : by === 'owner'
              ? PERSON_IDS.map((p) => ({ id: p, label: PEOPLE[p].name, owner: p, deals: deals.filter((d) => d.owner === p) }))
              : monthsOf(deals).map((m) => ({ id: m.id, label: m.long, deals: m.deals }))
    return groups.filter((g) => g.deals.length)
}

/* ---------------------------------- Sums ---------------------------------- */

export const sum = (deals: Deal[]) => deals.reduce((n, d) => n + d.value, 0)
export const weighted = (deals: Deal[]) => Math.round(deals.reduce((n, d) => n + (d.value * d.win) / 100, 0))

/** The months deals close in, first to last, with the deals in each. */
export function monthsOf(deals: Deal[]) {
    const months = new Map<string, { id: string; short: string; long: string; deals: Deal[] }>()
    for (const d of [...deals].sort((a, b) => a.close - b.close)) {
        const date = dateOf(d.close)
        const id = `${date.getUTCFullYear()}-${date.getUTCMonth()}`
        if (!months.has(id)) months.set(id, { id, short: MONTH.format(date), long: MONTH_YEAR.format(date), deals: [] })
        months.get(id)!.deals.push(d)
    }
    return [...months.values()]
}

/* --------------------------------- Format --------------------------------- */

const utc = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options })
const MONTH = utc({ month: 'short' })
const MONTH_YEAR = utc({ month: 'long', year: 'numeric' })
const SHORT = utc({ month: 'short', day: 'numeric' })
const LONG = utc({ month: 'short', day: 'numeric', year: 'numeric' })
const WEEKDAY = utc({ weekday: 'short' })
export const dateOf = (day: number) => new Date(TODAY + day * DAY)
export const shortDate = (day: number) => SHORT.format(dateOf(day))
export const longDate = (day: number) => LONG.format(dateOf(day))
/** For a date input: 2026-11-06, and back to an offset. */
export const isoDate = (day: number) => dateOf(day).toISOString().slice(0, 10)
export const fromIso = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - TODAY) / DAY)

export const money = (n: number) => `$${n.toLocaleString('en-US')}`
/** $1.49M, $236K, $950. */
export const compact = (n: number) => (n >= 999_500 ? `$${+(n / 1e6).toFixed(2)}M` : n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${n}`)
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** When a step is due: late, today, tomorrow, a weekday this week, then a date. */
export function dueOf({ due, time }: Pick<Step, 'due' | 'time'>) {
    const label = due < 0 ? `${plural(-due, 'day')} late` : due === 0 ? 'Today' : due === 1 ? 'Tomorrow' : due < 7 ? WEEKDAY.format(dateOf(due)) : shortDate(due)
    return time ? `${label} ${time}` : label
}
export const ago = (days: number) => (days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days}d ago`)
/** An open deal nobody has touched for ten days has gone quiet. */
export const isQuiet = (d: Deal) => isOpen(d) && d.touched >= 10

export const emailOf = (d: Deal, c: Contact) => `${slug(c.name.replace(/^Dr\. /, '').split(' ')[0])}@${slug(d.company)}.example`

/** Rows as a CSV file, quoted, with formulas defused so a spreadsheet won't run them. */
export function downloadCsv(deals: Deal[], name: string) {
    const cell = (v: string | number) => {
        const text = String(v)
        return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
    }
    const head = ['Company', 'Industry', 'Seats', 'Territory', 'Stage', 'Owner', 'Value', 'Win chance', 'Closes', 'Next step', 'Due', 'Days since touch']
    const rows = deals.map((d) => [d.company, d.industry, d.seats, territoryOf(d.territory).label, stageOf(d.stage).label, PEOPLE[d.owner].name, d.value, `${d.win}%`, isoDate(d.close), d.step?.text ?? '', d.step ? isoDate(d.step.due) : '', d.touched])
    const url = URL.createObjectURL(new Blob([[head, ...rows].map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: name })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
