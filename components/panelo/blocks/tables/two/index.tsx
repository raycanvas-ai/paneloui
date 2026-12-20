'use client'

import { dealColumns } from './columns'
import { deals, presence, type Deal } from './data'
import { RecordsTable, type View } from './records-table'

/* -------------------------------------------------------------------------- */
/*  tables/two preview: a partnerships pipeline in the records table, edge to  */
/*  edge like a page. The views are saved filter + sort pairs; two rows start  */
/*  selected and three teammates are "here", as in a shared workspace.        */
/* -------------------------------------------------------------------------- */

export { RecordsTable } from './records-table'
export { dealColumns, meetingLabel, Pill, Logo, tone } from './columns'
export type { RecordsTableProps, Sort, Filters, View } from './records-table'
export type { Column } from './columns'
export type { Deal, Presence, Tone } from './data'

export const dealViews: View[] = [
    { id: 'all', label: 'All Records' },
    { id: 'priority', label: 'High Priority', filters: { strength: ['very-strong', 'strong'], status: ['qualified', 'proposal', 'negotiation'] } },
    { id: 'value', label: 'Estimated Value', sort: { column: 'value', dir: 'desc' } },
    { id: 'soon', label: 'Meetings Soon', sort: { column: 'meeting', dir: 'asc' } },
]

/** The pipeline as one component: the deals, their columns and views, ready to drop in. */
export function DealsTable({ className }: { className?: string }) {
    return <RecordsTable<Deal> title="Growth Partnerships" emoji="🚀" rows={deals} columns={dealColumns} views={dealViews} presence={presence} defaultSelected={['lumen', 'corvid']} exportName="partnerships" className={className} />
}

export default function RecordsTablePage() {
    return (
        <div className="h-svh bg-card font-sans text-foreground">
            <DealsTable />
        </div>
    )
}
