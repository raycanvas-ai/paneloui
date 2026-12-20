'use client'

import { Planner } from './planner'

/* -------------------------------------------------------------------------- */
/*  calendars/one preview: the planner's week with its to-do sidebar, edge to  */
/*  edge like a page; Day and Month are a tab away, and on a phone the sidebar */
/*  becomes a drawer.                                                          */
/* -------------------------------------------------------------------------- */

export { Planner, tone } from './planner'
export type { PlannerProps, View } from './planner'
export { mondayOf, sampleEvents } from './data'
export type { CalendarEvent, Person, Todo, TodoGroup, Tone } from './data'

export default function PlannerPage() {
    return (
        <div className="h-svh bg-card font-sans text-foreground">
            <Planner />
        </div>
    )
}
