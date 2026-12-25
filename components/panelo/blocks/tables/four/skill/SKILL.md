---
name: panelo-sales-pipeline-style
description: Builds new pages and parts in the Panelo Sales Pipeline style (a 240px sidebar on a grey ground beside one white panel, a headline that is a sentence of numbers, a strip where each deal is a block as wide as its value and filled to its win chance, 50px table rows on hairlines, six stage colours used for nothing but stage, red only for late, monochrome company marks, a record that slides over the panel's end edge, 13–14px type). Use whenever adding, restyling or reviewing a CRM, pipeline, deals, companies, contacts, tasks or forecast screen in this app, so it looks like it shipped with the Sales Pipeline page (@panelo/tables-4).
---

# Sales Pipeline style

Every new screen should look like it shipped with the Sales Pipeline page. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/tables/four/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea

1. **Colour means one of two things.** A stage (`--st-lead` … `--st-won`, on dots, rings, the strip and the stage path) or late (`--late`, on overdue steps and deals gone quiet). Everything else is ink on white: company marks, faces, buttons, the current nav row, checkboxes.
2. **Fill is chance.** In the strip a block's width is a deal's value and its solid height is the chance of winning, so the solid area is the weighted pipeline. The ring in the table and the solid part of a forecast column say the same thing. Never fill a stage colour to mean anything else.
3. **The page leads with a sentence.** "$1.49M in 19 open deals": the number in ink, the words muted, 24px semibold. No row of stat cards.
4. **One panel on a ground.** The sidebar sits on `--ground`; the page is one `bg-card` panel, `rounded-2xl`, inset 8px. A record slides over its end edge and the list stays usable beside it.
5. **A teammate and a saved view are places.** They sit in the sidebar with the pages, and one white pill glides to whichever you're in.
6. **Everything counts from the deals.** Switch territory, move a stage or archive a row and every number, bar and count follows. Anything you can lose has Undo.

## Parts

All from `@/components/panelo-ui/blocks/tables/four/…`:

| Need | Module | Exports |
|---|---|---|
| Stage colours, ground, buttons, focus, popups | `parts` | `palette`, `hue`, `outline`, `primary`, `iconButton`, `raise`, `press`, `focusRing`, `insetFocus`, `popup`, `menuItem`, `menuLabel`, `menuSeparator`, `nth` |
| Company mark, person, stage, due date, chance, touches | `parts` | `Mark`, `Face`, `StageDot`, `StageName`, `Due`, `Ring`, `Touches`, `STEP_ICON` |
| Pick one from a menu, or from a submenu | `parts` | `Picker`, `Choices`, `stageOptions`, `SubContent` |
| A pill that glides to the current item | `parts` | `useGlide` |
| Headline, target meter, strip | `overview` | `Overview` |
| The table and its row menu | `table` | `DealsTable`, `RowMenu`, `ownerOptions` |
| Tabs, filters, group, sort, footer sums | `deals` | `DealsPage` |
| The record beside the list | `record` | `DealRecord`, `CopyEmail` |
| Inbox, Companies, Contacts, Tasks, Forecast | `pages` | `InboxPage`, `CompaniesPage`, `ContactsPage`, `TasksPage`, `ForecastPage`, `Updates` |
| New deal, ⌘K | `dialogs` | `NewDealDialog`, `SearchDialog` |
| Deals and what you can do to them, with Undo | `app` | `useDeals`, `AppProvider`, `useApp` |
| Types, sums, filters, formatting, CSV | `data` | `DEALS`, `STAGES`, `PEOPLE`, `sum`, `weighted`, `compact`, `money`, `ago`, `dueOf`, `isQuiet`, `downloadCsv` |

`index.tsx` is the shell to copy for a new screen: put `palette` on the root, or the stage colours resolve to nothing.

## Shell

```tsx
<div className={cn('flex h-svh overflow-hidden bg-(--ground)', palette)}>
  <div inert={!rail} className={rail ? 'w-[240px]' : 'w-0'}><Sidebar /></div>   {/* folds 240 → 0 */}
  <main className="relative flex flex-1 flex-col bg-card lg:my-2 lg:me-2 lg:rounded-2xl lg:ring-1 lg:ring-border/80">
    <header className="flex h-[52px] items-center border-b border-border/80">{/* toggle · h1 · search · bell · New deal */}</header>
    {/* the page scrolls inside; the record is an absolute 400px aside from 768px, a sheet below */}
  </main>
  {/* below 1024px the sidebar is a left Sheet with a plain dim */}
</div>
```

## Values

- **Type.** Headline 24px semibold `-0.02em`; record value 26px; page name 15px semibold; rows and tabs 13.5px; controls 13px; column heads 12.5px; second lines 12px. Every number is `tabular-nums`; money lines up at the end edge under its header.
- **Sizes.** Top bar 52px; sidebar rows 32px with 2px gaps; tab bar 48px; table head 36px, rows 50px (40px compact); footer 44px; strip 56px with 2px between blocks and 8px between stages.
- **Radius.** Controls and sidebar rows `rounded-lg`; marks `rounded-lg` at 28px; cards `rounded-xl`; panel `rounded-2xl`; strip blocks 3px with 8px at a stage's ends; faces round.
- **Lines.** `border-border/80` under the top bar and table head, `/60` between rows. No boxes around tables.
- **Icons.** `@keyline-icons/react`, 16px; the current nav icon swaps to its filled twin.
- **Dates.** Day offsets from `TODAY`, formatted in UTC, so server and browser print the same thing. Say when: "Today 16:30", "2 days late", "Fri", then a date past a week.

## Patterns

- **Columns drop, nothing scrolls sideways.** The panel is a container (`@container/main`): under 1140px owner names become faces and Activity goes; under 980px Next step moves under the company name; under 640px the stage moves under the value.
- **Filters.** One button that names what's on ("Over $100K") with an × to clear. The strip fades what doesn't match rather than removing it.
- **Hover card.** Hovering a block in the strip shows a 280px `bg-popover` card with an arrow on the block: name and value, chance and close date, then the next step. Plain facts, no sums to work out, never a black tooltip.
- **Selection.** The footer's sums switch to the picked rows and its actions appear in place. No floating bar.
- **Record.** Arrows step through the list in the order it shows. Opened from the keyboard it takes the focus; Escape closes it and gives the focus back to the row.
- **Empty.** Say what's empty and give the one way out (Show all deals, New deal).
- **RTL.** Names sit in `<bdi>`; the strip, the record and the drawer mirror.

## Motion

| What | How |
|---|---|
| Hover, colour | 150ms on named properties. Never `transition-all`. |
| Press | `active:scale-[0.96]`. |
| A deal changing stage | its block travels, 500ms on `cubic-bezier(0.77,0,0.175,1)`, and its colour follows. |
| Tabs, filters, pages | switch **instantly**; only the underline and the sidebar pill glide. |
| Record | slides in 300ms, out 200ms on `cubic-bezier(0.23,1,0.32,1)`. |
| Popups | grow from `--transform-origin`, rows cascade via `nth()`; a closed part stays at `opacity-0`. |

Every transform transition carries `motion-reduce:transition-none`.

## Don't

- Gradients, tinted panels, coloured company logos or a colour per person.
- A stage colour on something that isn't a stage, or red on something that isn't late.
- Stat cards above the table; the sentence, the meter and the strip already say it.
- A fade on tab panels or filtered rows.
- Raw palette colours or hex, or a number that isn't counted from the deals.

## Check before calling it done

1. `grep -nE "transition-all|bg-(gradient|linear)|(gray|zinc|slate)-[0-9]|ease-in\b|#[0-9a-fA-F]{3,6}\b" <new files>` finds nothing.
2. Screenshot beside the Sales Pipeline page at 1440, 1280, 1024, 768, 390 and 320, light and dark.
3. Click every control; Tab through; ⌘K searches, N starts a deal, Escape closes what's open.
4. Reduced motion: nothing moves. `dir="rtl"` with `lang="ar"`: sidebar, strip, record and arrows mirror.
