/* -------------------------------------------------------------------------- */
/*  A small film studio and everything it has on the go. Days are offsets from  */
/*  TODAY and format in UTC, so the server and the browser print the same      */
/*  thing. Swap ROWS for your own and everything else counts from it.          */
/* -------------------------------------------------------------------------- */

const DAY = 86_400_000
/** Tuesday, March 2, 2027. */
export const TODAY = Date.UTC(2027, 2, 2)
export const COMPANY = 'Saltbox Films'

export type StageId = 'pitch' | 'research' | 'budget' | 'greenlit' | 'production'
/** `next` is what the main button does to a film that stands here. */
export const STAGES: { id: StageId; label: string; next: string }[] = [
    { id: 'pitch', label: 'Pitch', next: 'Start research' },
    { id: 'research', label: 'Research', next: 'Send budget' },
    { id: 'budget', label: 'Budget sent', next: 'Greenlight it' },
    { id: 'greenlit', label: 'Greenlit', next: 'Record payment' },
    { id: 'production', label: 'In production', next: 'Send a message' },
]
export const stageAt = (id: StageId) => STAGES.findIndex((s) => s.id === id)
export const stageOf = (id: StageId) => STAGES[stageAt(id)]

export type Person = { name: string; face?: string }
export type ProducerId = 'ines' | 'samir' | 'jonah'
const face = (slug: string) => `/avatars/${slug}.webp`
export const PRODUCERS: Record<ProducerId, Person> = {
    ines: { name: 'Ines Calder', face: face('ann-press') },
    samir: { name: 'Samir Osei', face: face('kianna-vaccaro') },
    jonah: { name: 'Jonah Beck', face: face('luca-bertrand') },
}
export const PRODUCER_IDS = Object.keys(PRODUCERS) as ProducerId[]
export const ME: ProducerId = 'ines'

export type Way = 'train' | 'car' | 'ferry' | 'plane' | 'foot'
/** One place on the schedule. `rate` is a day there for the whole crew, `cleared` that they may film, `by` how they get there. */
export type Stop = { place: string; days: number; rate: number; cleared?: boolean; by?: Way }
export type Call = { id: string; day: number; time: string; what: string; how: 'Video call' | 'Phone call'; who: ProducerId; done?: boolean }
export type Budget = { id: string; sent: number; days: number; total: number; opened: number; state: 'sent' | 'accepted' | 'replaced' }
export type Note = { id: string; who: ProducerId; day: number; text: string }
export type Task = { id: string; text: string; due: number; done?: boolean }
export type EntryKind = 'pitch' | 'schedule' | 'budget' | 'opened' | 'stage' | 'mail' | 'paid' | 'note' | 'call'
export type Entry = { id: string; kind: EntryKind; title: string; text: string; day: number; time: string }

export type Film = {
    id: string
    ref: number
    title: string
    where: string
    /** A 4:3 still, once there is one, and how far down it to look when it's cropped (0 to 100). */
    photo?: string
    focus?: number
    /** The film in one line, in their words. */
    logline: string
    start: number
    /** The first day, and how many people are on set. */
    crew: number
    /** Who directs. */
    people: Person[]
    tag?: string
    stops: Stop[]
    stage: StageId
    /** Days in this stage, and since they pitched it. */
    since: number
    first: number
    producer: ProducerId
    email: string
    phone: string
    source: string
    /** Updates go out every this many days. 0 is off. */
    every: number
    mailed: number
    /** How many of the three payments are in. */
    paid: number
    calls: Call[]
    budgets: Budget[]
    notes: Note[]
    tasks: Task[]
    log: Entry[]
}

/* --------------------------------- Format --------------------------------- */

const format = (day: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(TODAY + day * DAY)
export const shortDay = (day: number) => format(day, { month: 'short', day: 'numeric' })
export const longDay = (day: number) => format(day, { month: 'long', day: 'numeric', year: 'numeric' })
export const weekday = (day: number, style: 'long' | 'short' = 'long') => format(day, { weekday: style })
export const monthOf = (day: number, style: 'long' | 'short' = 'short') => format(day, { month: style })
export const dateOf = (day: number) => new Date(TODAY + day * DAY).getUTCDate()
export const isWeekend = (day: number) => new Date(TODAY + day * DAY).getUTCDay() % 6 === 0
/** Today, Tomorrow, Yesterday, then a date. */
export const near = (day: number) => (day === 0 ? 'Today' : day === 1 ? 'Tomorrow' : day === -1 ? 'Yesterday' : day > 1 && day < 7 ? weekday(day) : shortDay(day))
export const toIso = (day: number) => new Date(TODAY + day * DAY).toISOString().slice(0, 10)
export const fromIso = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - TODAY) / DAY)
/** $71K, where a card has no room for the rest. */
export const brief = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: n < 1e6 ? 0 : 1 }).format(n)
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)
export const firstName = (name: string) => name.split(' ')[0]
export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
export const until = (time: string, minutes = 30) => {
    const t = +time.slice(0, 2) * 60 + +time.slice(3) + minutes
    return `${time} – ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/* ---------------------------------- Sums ---------------------------------- */

export const daysOf = (stops: Stop[]) => stops.reduce((n, s) => n + s.days, 0)
export const clearedOf = (stops: Stop[]) => stops.reduce((n, s) => n + (s.cleared ? s.days : 0), 0)
export const priceOf = (stops: Stop[]) => stops.reduce((n, s) => n + s.days * s.rate, 0)
export const total = (films: Film[]) => films.reduce((n, t) => n + priceOf(t.stops), 0)
export const isOpen = (t: Film) => t.stage !== 'production'
export const dates = (t: Film) => {
    const end = t.start + daysOf(t.stops) - 1
    return `${shortDay(t.start)} – ${monthOf(t.start) === monthOf(end) ? dateOf(end) : shortDay(end)}`
}
/** Two people who share a name share it here too. */
export const names = (people: Person[], short = false) => {
    if (people.length < 2) return short ? firstName(people[0].name) : people[0].name
    const [a, b] = people.map((p) => p.name.split(' '))
    return short || a[1] === b[1] ? `${a[0]} and ${b[0]}${short ? '' : ` ${b[1]}`}` : `${people[0].name} and ${people[1].name}`
}
export const countdown = (t: Film) => (t.start > 1 ? `In ${t.start} days` : t.start === 1 ? 'Tomorrow' : t.start === 0 ? 'Today' : `Day ${1 - t.start} of ${daysOf(t.stops)}`)

/** A quarter to sign, half two months before the first day, the rest three weeks before it. */
export const paymentsOf = (t: Film) =>
    [
        { label: 'First payment', share: 0.25, due: null },
        { label: 'Second payment', share: 0.5, due: t.start - 60 },
        { label: 'Last payment', share: 0.25, due: t.start - 21 },
    ].map((p, i) => ({ ...p, amount: priceOf(t.stops) * p.share, paid: i < t.paid, late: t.stage === 'greenlit' && i >= t.paid && p.due !== null && p.due < 0 }))

/** What an update says at each stage. */
export const NOTE: Record<StageId, string> = { pitch: 'We’ve read your pitch', research: 'Where the research stands', budget: 'Any questions on the budget?', greenlit: 'The plan for day one', production: 'How was today?' }
/** The next update, or null when they are off. */
export const nextMail = (t: Film) => (t.every ? { text: NOTE[t.stage], day: Math.max(1, t.every - t.mailed) } : null)
export const EVERY = [
    { id: '3', label: 'Every 3 days' },
    { id: '7', label: 'Every week' },
    { id: '14', label: 'Every 2 weeks' },
    { id: '0', label: 'Off' },
]
export const everyLabel = (n: number) => EVERY.find((e) => e.id === String(n))!.label

/** What happens next on a film, and whether it's late. */
export function upNext(t: Film): { kind: 'call' | 'paid' | 'mail'; text: string; late?: boolean } | null {
    const late = paymentsOf(t).find((p) => p.late)
    if (late) return { kind: 'paid', text: `${late.label} ${-late.due!} days late`, late: true }
    const call = t.calls.filter((c) => !c.done && c.day >= 0).sort((a, b) => a.day - b.day)[0]
    if (call) return { kind: 'call', text: `Call ${near(call.day).replace(/^To/, 'to')}, ${call.time}` }
    const mail = nextMail(t)
    return mail && { kind: 'mail', text: `Email ${near(mail.day).replace(/^To/, 'to')}` }
}

/* ---------------------------------- Films --------------------------------- */

let made = 0
export const entry = (kind: EntryKind, title: string, text: string, day = 0, time = 'now'): Entry => ({ id: `e${made++}`, kind, title, text, day, time })
const at = (n: number) => `${String(9 + (n % 8)).padStart(2, '0')}:${String((n * 13) % 60).padStart(2, '0')}`

type Row = {
    title: string
    where: string
    photo?: string
    focus?: number
    logline: string
    start: string
    crew: number
    people: (string | [name: string, face: string])[]
    stops: [place: string, days: number, rate: number, cleared?: 0 | 1, by?: Way][]
    stage: StageId
    since: number
    first: number
    producer: ProducerId
} & Partial<Pick<Film, 'tag' | 'paid' | 'calls' | 'notes' | 'tasks' | 'every' | 'source'>>

/** Fills in what a film at its stage would have by now: calls made, budgets sent, and the story of it. */
function make(r: Row, i: number): Film {
    const ref = 2148 - i * 3
    const step = stageAt(r.stage)
    const stops: Stop[] = r.stops.map(([place, days, rate, cleared, by]) => ({ place, days, rate, cleared: !!cleared, by }))
    const people = r.people.map((p) => (typeof p === 'string' ? { name: p } : { name: p[0], face: face(p[1]) }))
    const who = firstName(PRODUCERS[r.producer].name)
    const lead = firstName(people[0].name)
    const days = daysOf(stops)
    const seen = 1 + (ref % 3)
    // The stages behind it, spread evenly between the first message and the day it got here.
    const past = (n: number) => -Math.round(r.first - ((r.first - r.since) * n) / Math.max(step, 1))
    const log: Entry[] = [entry('pitch', `${lead} pitched it`, `“${r.logline}”`, -r.first, at(ref))]
    if (step >= 1) log.unshift(entry('call', `${who} called ${lead}`, 'Half an hour on who is in it, and who said no.', past(1), at(ref + 3)), entry('schedule', 'First schedule drawn', `${stops.map((s) => s.place).join(', ')}. ${plural(days, 'day')} in all.`, past(1), at(ref + 4)))
    if (step >= 2) log.unshift(entry('budget', 'Budget sent', `${plural(days, 'day')} for ${money(priceOf(stops))}, by email.`, past(2), at(ref + 5)))
    if (step === 2) log.unshift(entry('opened', `${lead} opened the budget ${times(seen + 1)}`, `The longest look was at ${stops[1]?.place ?? stops[0].place}.`, -Math.max(0, r.since - 2), at(ref + 2)))
    if (step >= 3) log.unshift(entry('paid', 'First payment in', `${money(priceOf(stops) * 0.25)} came in, and the crew is booked.`, past(3), at(ref + 1)))
    if (step >= 4) log.unshift(entry('stage', 'Day one', `${lead} sent a still from the first set-up.`, r.since * -1, at(ref + 6)))
    return {
        id: r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        ref,
        title: r.title,
        where: r.where,
        focus: r.focus,
        photo: r.photo && `/carousel/${r.photo}.webp`,
        logline: r.logline,
        start: fromIso(r.start),
        crew: r.crew,
        people,
        tag: r.tag,
        stops,
        stage: r.stage,
        since: r.since,
        first: r.first,
        producer: r.producer,
        email: `${people[0].name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
        phone: `(503) 555-01${String(10 + ((ref * 7) % 89))}`,
        source: r.source ?? ['A friend', 'An agent', 'A festival'][ref % 3],
        every: r.every ?? 7,
        mailed: Math.min(r.since, 5),
        paid: r.paid ?? (step >= 4 ? 3 : step === 3 ? 1 : 0),
        calls: r.calls ?? [],
        budgets: step < 2 ? [] : [{ id: `B-${ref}`, sent: past(2), days, total: priceOf(stops), opened: step === 2 ? seen + 1 : 5, state: step > 2 ? 'accepted' : 'sent' }],
        notes: r.notes ?? [],
        tasks: r.tasks ?? [],
        log,
    }
}

const call = (id: string, day: number, time: string, what: string, who: ProducerId, how: Call['how'] = 'Video call'): Call => ({ id, day, time, what, how, who })

const ROWS: Row[] = [
    { title: 'The Keeper', where: 'Scotland', logline: 'The lighthouse goes automatic. Nobody tells the keeper.', start: '2027-11-06', crew: 5, people: [['Mira Sorel', 'esme-harrow'], ['Otto Amory', 'oscar-bellamy']], stops: [['Skerry', 10, 4200]], stage: 'pitch', since: 0, first: 0, producer: 'ines' },
    { title: 'Fourteen at Table', where: 'Portugal', logline: 'One family, one lunch, one argument, all in real time.', start: '2027-09-17', crew: 9, people: ['Rui Matos'], stops: [['Sintra', 4, 11500]], stage: 'pitch', since: 1, first: 1, producer: 'samir' },
    { title: 'One Train a Day', where: 'Japan', logline: 'A year with the last stationmaster on the line.', start: '2027-10-09', crew: 4, people: [['Nell Whitlock', 'clara-whitlock']], stops: [['Okutama', 14, 3900]], stage: 'pitch', since: 1, first: 1, producer: 'jonah' },
    { title: 'None of Us Can Sail', where: 'Croatia', logline: 'Six old friends buy a boat. That’s it, that’s the film.', start: '2027-06-19', crew: 3, people: ['Perry Aalto', 'Gus Penhale'], stops: [['Split', 7, 5200]], stage: 'pitch', since: 3, first: 3, producer: 'ines' },

    { title: 'The Long Swim', where: 'Greece', photo: 'coast', logline: 'Every morning for forty years she has swum to the next village.', start: '2027-05-22', crew: 6, people: [['Thea Saris', 'livia-saris'], ['Dario Venn', 'dario-venn']], stops: [['Chania', 2, 6400, 1], ['Loutro', 3, 7100, 0, 'ferry'], ['Sougia', 2, 6800, 0, 'foot'], ['Zakros', 2, 6400, 0, 'car']], stage: 'research', since: 2, first: 9, producer: 'ines', calls: [call('c1', 1, '10:30', 'Go through the schedule', 'ines')] },
    { title: 'Correct Change', where: 'Animated', photo: 'still-coin', focus: 30, logline: 'She has one coin left, and the machine has opinions.', start: '2027-06-05', crew: 12, people: [['Ruben Ferrand', 'mateo-ferrand']], stops: [['Voices', 3, 8200, 1], ['Foley', 2, 5400, 1, 'foot'], ['Mix', 3, 7600, 0, 'car']], stage: 'research', since: 4, first: 12, producer: 'jonah' },

    {
        title: 'The Quiet Shore', where: 'Italy', photo: 'lake', logline: 'Two brothers haven’t spoken since 1994. They share a jetty.', start: '2027-04-17', crew: 8, people: [['Leila Haddad', 'anouk-delacroix'], ['Karim Haddad', 'jaydon-aminoff']], tag: 'Second film',
        stops: [['Milan', 2, 6900, 1], ['Riva del Garda', 4, 8350, 1, 'train'], ['Ortisei', 3, 7800, 1, 'car'], ['Venice', 2, 9600, 0, 'train']], stage: 'budget', since: 3, first: 21, producer: 'ines', every: 3, source: 'A festival',
        calls: [call('c2', 0, '15:30', 'Questions about the budget', 'ines')],
        notes: [{ id: 'n1', who: 'ines', day: -4, text: 'Karim wants first light on the jetty. No call time after 05:30 at the lake.' }],
        tasks: [{ id: 't1', text: 'Get the canal permit from Venice before Friday', due: 1 }, { id: 't2', text: 'Book a second boat for the jetty scene, April 21', due: 3 }, { id: 't3', text: 'Check the camera car fits the lake road', due: -2, done: true }],
    },
    { title: 'Eight Arms Home', where: 'Animated', photo: 'still-orbit', logline: 'She went up alone. She’s coming back with company.', start: '2027-07-03', crew: 21, people: [['Greta Lind', 'freya-lindholm']], stops: [['Voices', 3, 9800], ['Orchestra', 4, 14500, 0, 'foot']], stage: 'budget', since: 1, first: 14, producer: 'samir', tag: 'Series' },

    { title: 'Lighter Than Air', where: 'Egypt', photo: 'palms', logline: 'At sixty-one, she becomes the first woman to fly over Luxor.', start: '2027-03-08', crew: 7, people: [['Rosa Maren', 'maria-lubin']], stops: [['Cairo', 2, 5600, 1], ['Luxor', 4, 8900, 1, 'plane'], ['Aswan', 3, 6100, 1, 'train']], stage: 'greenlit', since: 41, first: 78, producer: 'ines', paid: 3, calls: [call('c3', 2, '09:00', 'Last questions before day one', 'ines', 'Phone call')] },
    { title: 'The Porters', where: 'Nepal', photo: 'peaks', logline: 'The way up Everest, told by the people who carry it.', start: '2027-03-20', crew: 4, people: [['Anton Ekstrom', 'michael-ekstrom']], stops: [['Kathmandu', 2, 3800, 1], ['Namche', 3, 4600, 1, 'plane'], ['Tengboche', 2, 4900, 1, 'foot'], ['Pheriche', 4, 5200, 1, 'foot']], stage: 'greenlit', since: 33, first: 90, producer: 'jonah', paid: 2 },
    { title: 'Low Cloud', where: 'Canada', photo: 'valley', logline: 'A weather station, two scientists and one very long winter.', start: '2027-09-12', crew: 5, people: [['Theo Haas', 'wilder-haas'], ['Ada Lubin', 'aspen-lubin']], stops: [['Victoria', 2, 5100, 1], ['Tofino', 5, 6700, 1, 'car'], ['Telegraph Cove', 3, 7200, 1, 'car']], stage: 'greenlit', since: 9, first: 38, producer: 'samir' },

    { title: 'Under the Falls', where: 'New Zealand', photo: 'waterfall', logline: 'Nobody had ever dived the pool. There was a reason.', start: '2027-02-24', crew: 9, people: [['Jack Rowe', 'john-clarkson'], ['Ivy Castell', 'ivy-castellane']], stops: [['Queenstown', 2, 6200, 1], ['Te Anau', 3, 7400, 1, 'car'], ['Milford', 4, 9900, 1, 'foot'], ['Dunedin', 2, 5300, 1, 'car']], stage: 'production', since: 6, first: 131, producer: 'jonah' },
    { title: 'Nobody Feeds the Cat', where: 'Animated', photo: 'still-cat', focus: 100, logline: 'Four flatmates, one cat, and four different stories.', start: '2027-02-27', crew: 11, people: ['June Calloway', 'Femi Adeyemi'], stops: [['Voices', 4, 6800, 1], ['Foley', 2, 4700, 1, 'foot'], ['Mix', 4, 7900, 1, 'foot']], stage: 'production', since: 3, first: 104, producer: 'samir', tag: 'Short' },
]
export const FILMS: Film[] = ROWS.map(make)
