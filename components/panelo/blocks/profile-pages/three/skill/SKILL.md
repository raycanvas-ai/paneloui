---
name: panelo-contact-record-style
description: Builds new pages and parts in the Panelo CRM Contact style (soft trays lifted by a shadow-as-border on a pale ground, concentric 20/14/10px corners, one periwinkle-indigo accent, tinted label pills, 40px kind tiles, segmented tabs with counts, 15px body type, reorderable side panels). Use whenever adding, restyling or reviewing a record page, detail panel, activity list, task list, tag, tab bar or form in this app, so it looks like it shipped with the CRM Contact page (@panelo/profile-pages-3).
---

# CRM Contact style

Every new screen should look like it shipped with the CRM Contact page. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/profile-pages/three/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea

1. **Trays hold panels.** A tray is a column (or the header): a breath lighter than the page, lifted only by a shadow-as-border. Inside it sit panels (the ground showing through) or white cards. Corners are concentric: tray 20px with 6px padding, panels and cards 14px, tabs and buttons 10px.
2. **Shadows for depth, borders for structure.** Trays, cards, outline buttons and the selected tab take `raise` (three transparent layers; one white ring in dark). Dividers between rows stay hairlines (`divide-border/70`).
3. **One accent.** `--ct-accent`, a periwinkle indigo mixed from the theme's blue and violet tones, marks the brand, the filled button, calls and "In Progress". Every other colour names a kind or a risk: green meetings, magenta notes, amber follow-ups, rose high priority.
4. **Every count is rows.** Tab badges and card totals count the arrays they sit over; adding a task moves them.
5. **Every control does something.** Email and call are `mailto:` and `tel:`, Create task and the video button open a form, Add to list is a checkbox menu, the status pill is a menu, the grip moves its panel, the share tile copies. Anything regrettable toasts with Undo.

## Parts

All from `@/components/panelo-ui/blocks/profile-pages/three/…`:

| Need | Module | Exports |
|---|---|---|
| Tray, panel, card, card title, depth | `parts` | `tray`, `panel`, `card`, `cardTitle`, `raise` |
| Buttons | `parts` | `outline` (42px), `square`, `primary` (38px accent), `ghost` (28px chrome) |
| Pills and tiles | `parts` | `Tag` (`sm` 26px, `md` 30px, `dot`), `Tile` (40px kind tile), `tone(t)` |
| A fact, long text, copy feedback, toasts | `parts` | `Field` (`strong` for key fields), `More`, `CopyIcon` + `useCopy`, `useToast` |
| History column (segmented tabs over cards) | `records` | `Records`, `KIND_ICON` |
| Task / log form, edit form | `dialogs` | `ComposeDialog`, `EditDialog` |
| Data, tones, formatting | `data` | `contact`, `company`, `activity`, `tasks`, `calls`, `deals`, `emails`, `KINDS`, `STAGES`, `stamp`, `usd` |

`index.tsx` is the page to copy: top bar, header tray, then the three-column grid.

## Layout

- No app shell: the page drops into a route. Top bar `h-20` (content centred 36px down) with a hairline under it, inset to the content padding (`px-6`, `px-4` on phones): back and forward, a breadcrumb, the one filled **Create** menu.
- Header tray `p-6`: an 80px photo (`rounded-[12px]`, 1px outline `black/10`, `white/10` in dark), the name at 30px medium, the role line at 15px `foreground/70`; the actions bottom-aligned at the end: three 42px squares, then labelled outline buttons and a kebab. On phones the seven actions share one row as equal squares.
- Grid `gap-5`: one column, then `lg` two (the history spans both rows), then at `xl` three in a 376 : 628 : 376 ratio. From `xl` the page is one screen tall (`h-svh`) and each column scrolls on its own; the last panel or card fills the column.

## Values

- **Type:** body, labels and values 15px / 22px (descriptions 23px). Panel and card titles 20px semibold `tracking-[-0.01em]`; row titles 17px medium; button text 16px; pills 14–15px. Numbers and dates `tabular-nums`.
- **Text tones:** key labels `foreground/85` medium, other labels `muted-foreground`, values `foreground/60`, dates and totals `muted-foreground`. All clear 4.5:1.
- **Fields:** label, `mt-2`, value; fields `gap-7`; first field 24px under the panel title.
- **Rows:** 40px tile, `gap-[21px]`, `py-[18px]`, title line then detail `mt-3`; tasks add the date (`mt-1.5`), description (`mt-2.5`) and pills (`mt-3.5`).
- **Tones:** `tone(t)` sets `--t-bg` (10% wash), `--t-line` (22%), `--t-ink` (74% toward foreground) and `--t-solid`. Tiles use a 17% wash and the glyph deepened. No hex, no palette greys, no gradients.
- **Icons:** `@keyline-icons/react` at 1.5px stroke beside regular text (20px in buttons, 16px in chrome); `/fill` glyphs inside kind tiles. Brand logos are the monochrome `SocialMark`s.

## Patterns

- **Segmented tabs:** a `foreground/[0.03]` track (`rounded-[14px] p-1`), tabs share its spare width, the selected one a white lifted pill (`rounded-[10px]`). Hairlines split unselected neighbours and drop away beside the selected tab. Counts are 24px grey chips. Panels switch instantly.
- **Reorderable panels:** a 28px grip before each title. Press-and-drag moves the panel within or across the side columns (a 2px accent line marks the landing spot); ↑ ↓ reorder and ← → switch columns (mirrored in RTL), focus stays on the grip and a live region announces the new place.
- **Status pill:** the pill is the menu trigger; Done strikes the task through and drops it from the open count.
- **Long text:** cut at a word with an inline "… Show more".
- **Copy:** the icon cross-fades to a check: scale 0.25 → 1, blur 4px → 0, opacity, 300ms on `cubic-bezier(0.2,0,0,1)`.
- **Forms:** 480px, 18px title, a one-line description of what happens next, labels above fields, radio pills, Enter submits, the primary disabled until the form can succeed, errors as a sentence under the field.

## Motion

Press `active:scale-[0.96]` (never below 0.95). Hover and colour 150ms. New rows tint in the accent and fade over 1.2s. Toasts rise 12px on enter. Name every transitioned property; every transform carries `motion-reduce:transition-none`.

## Don't

- Borders on cards or buttons where a shadow-as-border belongs, or shadows on dividers.
- Radii that ignore the tray's padding.
- A second filled button, a second accent, or colour that doesn't name a kind or a risk.
- Text lighter than 4.5:1, even where a mock-up shows it.

## Check before calling it done

1. `grep -nE "shadow-(sm|md|lg|xl)|transition-all|(gray|zinc|slate)-[0-9]|ease-in\b|#[0-9a-fA-F]{3,6}\b" <new files>`: only the toast's `shadow-lg` is expected.
2. Screenshot at 1468×1324, 1280, 768, 390 and 320, light and dark: no horizontal scroll; from 1280 the document is exactly one screen tall.
3. Click every control, tab through the page, move a panel with the keyboard, then set `dir="rtl"` and `lang="ar"`: columns, arrows and chevrons mirror; phone numbers stay left to right.
