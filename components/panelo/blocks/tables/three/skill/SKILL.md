---
name: panelo-audit-log-style
description: Builds new pages and parts in the Panelo Audit Log style (a 228px settings sidebar on a grey ground with hairline-split sections, a desktop-app top bar with back, forward and 200px tabs, one white 16px-radius sheet, 32px controls lifted by a shadow-as-border, 40px table rows of sentences with hairline chips, one orange-red accent on the current page, ink checkboxes, 13–14px type). Use whenever adding, restyling or reviewing a log, history, table, filter bar, pager or record tab in this app, so it looks like it shipped with the Audit Log page (@panelo/tables-3).
---

# Audit Log style

Every new screen should look like it shipped with the Audit Log page. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/tables/three/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea

1. **A grey ground, one white sheet.** The top bar and sidebar sit on the ground (`foreground` at 4.5% over `background`); the page is one `bg-card` sheet, `rounded-2xl`, a `ring-border/80` edge, inset 8px from the side and 12px from the bottom.
2. **Controls are lifted, not boxed.** Every 32px control (filters, Export, search, pager keys, page size) is white with `raise`, a shadow-as-border: three transparent layers in light, one white ring in dark. Dividers stay hairlines.
3. **One accent, used once.** `--al-accent` (the theme's orange pulled halfway to `--destructive`) rings the current page. Selection is ink: checkboxes fill with `foreground`. Green and red appear only as a 6px dot on a change chip, meaning done/live or undone/removed.
4. **A row is a sentence.** Subject in `font-medium`, the verb muted, the new value on a hairline chip. In a record's own tab the subject drops and the verb is capitalised ("Marked as Active").
5. **The current place is white and raised.** The active tab and the current sidebar row are `bg-card` with the same shadow-as-border; everything else is flat.
6. **Every control does something.** A subject opens its record in a tab; back and forward walk the tabs you visited; + opens a recently changed record; the search icon and `/` focus the search; selection changes Export to "Export N as CSV".

## Parts

All from `@/components/panelo-ui/blocks/tables/three/…`:

| Need | Module | Exports |
|---|---|---|
| Accent, buttons, focus, depth, popups, menu rows | `parts` | `palette`, `outline`, `iconButton`, `raise`, `press`, `focusRing`, `insetFocus`, `popup`, `menuItem`, `menuLabel`, `menuSeparator` |
| Kind icons and faces | `parts` | `KIND_ICON`, `Face` (16px round photo with a hairline outline) |
| The log: header, filters, table, footer | `audit-log` | `AuditLog` (`record` scopes it to one record, `onOpen` opens a record's tab) |
| The settings sidebar (column and drawer) | `sidebar` | `Sidebar` |
| Rows, kinds, authors, ranges, formatting, CSV | `data` | `ACTIVITIES`, `KINDS`, `AUTHORS`, `RANGES`, `subjectOf`, `recordKey`, `sentenceOf`, `dateOf`, `timeOf`, `toneOf`, `downloadCsv` |

`index.tsx` is the shell to copy for a new screen.

## Shell

```tsx
<Tabs className="flex h-svh flex-col bg-[color-mix(in_oklab,var(--foreground)_4.5%,var(--background))]">
  <header className="flex h-12 items-center">{/* 228px zone: brand (22px ink tile + name), toggle, search, back, forward · tabs · + */}</header>
  <div className="flex min-h-0 flex-1">
    <div inert={!rail} className={rail ? 'w-[228px]' : 'w-0'}><Sidebar /></div>  {/* folds 228 → 0 */}
    <main className="mx-2 mb-3 flex flex-1 flex-col rounded-2xl bg-card ring-1 ring-border/80 lg:ms-0">{/* TabsPanel keepMounted per tab */}</main>
  </div>
  {/* below 1024px the sidebar is a left Sheet with a plain dim */}
</Tabs>
```

## Values

- **Type.** Page title 20px semibold `-0.01em`; subtitle 13.5px muted. Rows, sidebar and tabs 14px; controls 13px medium; chips 13px; section labels and counts 12px. Timestamps, counts and the footer `tabular-nums`; pager digits not (they read as slab ones).
- **Sizes.** Top bar 48px; tabs 200 × 32 with 8px gaps; sidebar rows 32px with 2px gaps; table header and rows 40px; checkbox cell 44px; Author and Timestamp columns 263 / 264px from 1280px.
- **Greys.** Inactive tab `foreground/[0.035]`, hover `0.04–0.06`, table head `muted` 55% over `card`, row hover `0.015`, selected row `0.025`.
- **Radius.** Controls, tabs and sidebar rows `rounded-lg`; chips `rounded-md`; table `rounded-[10px]`; sheet `rounded-2xl`; popups `rounded-xl`; checkboxes 4.5px; faces round.
- **Icons.** `@keyline-icons/react`, 16px in rows and tabs, 14px in controls, 18px in the top bar. One icon per kind (`KIND_ICON`).
- **Dates.** `Intl.DateTimeFormat` in UTC from a day offset and seconds since midnight, so server and browser print the same time. The date is muted, the time is ink.

## Patterns

- **Filters.** Menus that stay open: a checkbox per kind with its count in the range, a checkbox per author with their face, a radio for the range. The trigger names what's on ("Orders", "2 authors"). Every change goes back to page 1.
- **Empty.** "No activities match", the query named, and Clear filters (when anything is filtered).
- **Pager.** Prev, a window of five pages 4px apart, next, 8px out from the pages; then Items per page. The current page has `aria-current` and the accent ring.
- **Narrow.** Below 1280px the Author and Timestamp columns fold into a line under the sentence (face, name · date time). Below 640px Back/Forward and Items per page hide and the footer wraps.
- **RTL.** Names and timestamps sit in `<bdi>` so Latin text keeps its order; arrows and chevrons mirror.

## Motion

| What | How |
|---|---|
| Hover, colour | 150ms on named properties. Never `transition-all`. |
| Press | `active:not-disabled:scale-[0.96]`. |
| Tabs, filters, pages | switch **instantly**; no fade on panels or rows. |
| Sidebar fold | width 300ms on `cubic-bezier(0.77,0,0.175,1)`, the top-bar zone and sheet margin with it. |
| Popups | scale from 0.96 at `--transform-origin`, 150ms in, 100ms out; a closed part stays at `opacity-0`. |
| Drawer | slides itself; plain dim, no blur. |

Every transform transition carries `motion-reduce:transition-none`.

## Don't

- Colour gradients, tinted panels, or a second accent (no blue checkboxes beside the orange page ring).
- A shadow on a static surface other than `raise` controls and the current tab/row; `shadow-lg` is for popups only.
- A fade on tab panels or filtered rows.
- Raw palette greys, or hex anywhere.
- A number that isn't counted from rows, or a control with no outcome.

## Check before calling it done

1. `grep -nE "shadow-(sm|md|xl)|transition-all|(gray|zinc|slate)-[0-9]|ease-in\b|#[0-9a-fA-F]{3,6}\b" <new files>` finds nothing.
2. Screenshot beside the Audit Log page at 1440, 1280, 1024, 768 and 390, light and dark.
3. Click every control; Tab through; `/` focuses search; Escape closes menus and the drawer.
4. Reduced motion: nothing moves. `dir="rtl"` with `lang="ar"`: sidebar, tabs, arrows and the pager mirror.
