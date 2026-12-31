---
name: panelo-film-pipeline-style
description: Builds new pages and parts in the Panelo Film Pipeline style (a white panel inset in a neutral grey shell with a 232px sidebar, a board of cards that each lead with a still, a floating drawer over the board with a stepper pill hanging off its edge, stages as a path of arrows, a shoot drawn to scale that you drag, days as ticks, one indigo, red only for late money, 13px type). Use whenever adding, restyling or reviewing a films, productions, schedule, budgets, payments or directors screen in this app, so it looks like it shipped with the Film Pipeline page (@panelo/dashboard-pages-31).
---

# Film Pipeline style

Every new screen should look like it shipped with the Film Pipeline page. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/dashboard-pages/thirtyone/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea

1. **The pictures bring the colour.** Every film past its pitch leads with a still. Everything round it is white, ink and one indigo, so nothing competes with the work.
2. **A pitch is words.** Until there's a picture the card is the logline, in quotes, with one button. Don't fill the gap with an icon or a grey box; a thumbnail shows the first day instead.
3. **One thing opens over the page.** A film is a drawer: it floats 8px off the edge, the board stays put behind it, and the pill on its side steps through the column. Swipe it, press outside, or Escape.
4. **Draw it to scale.** The schedule is a strip where a day is a width. Drag the train between two places and a day changes hands while the budget follows. The same days are ticks on the card: indigo is cleared, grey isn't, ink is behind you.
5. **The app keeps up.** Moving a day makes the budget out of date, and the main button becomes Send new budget.
6. **Everything has Undo.** No "are you sure". Do it, say it in a toast, offer the way back.

## Parts

All from `@/components/panelo-ui/blocks/dashboard-pages/thirtyone/…`:

| Need | Module | Exports |
|---|---|---|
| Colours, buttons, focus, field, chips, popups | `parts` | `palette`, `primary`, `outline`, `squareButton`, `iconButton`, `link`, `field`, `chip`, `glass`, `raise`, `press`, `focusRing`, `insetFocus`, `popup`, `menuItem`, `nth` |
| Still, person, pair, day ticks, icon disc, mark | `parts` | `Photo`, `Face`, `Faces`, `Days`, `Disc`, `SaltboxMark` |
| Pick one from a menu, a pill that glides | `parts` | `Picker`, `producerOptions`, `useGlide` |
| The shoot, drawn to scale | `schedule` | `Schedule` |
| Columns, cards, drag | `board` | `Board` |
| The drawer | `record` | `FilmDrawer` |
| Story so far, calls, budgets, payments, notes, to do | `sections` | `Activity`, `Calls`, `Budgets`, `Payments`, `Notes`, `Tasks` |
| List, calendar, directors, payments | `pages` | `ListPage`, `CalendarPage`, `PeoplePage`, `PaymentsPage` |
| Sidebar, new film | `sidebar`, `dialog` | `Sidebar`, `NewFilm` |
| Films and what you can do to them, with Undo | `app` | `useFilms`, `AppProvider`, `useApp`, `liveBudget`, `isStale` |
| Types, sums, dates | `data` | `FILMS`, `STAGES`, `priceOf`, `daysOf`, `paymentsOf`, `upNext`, `near`, `money`, `brief` |

`index.tsx` is the shell to copy for a new screen: put `palette` on the root, or the colours resolve to nothing. Change `--brand` and the whole page re-themes.

## Values

- **Type.** Page name 16px semibold; film title in the drawer 20px; the price 22px `-0.02em`; section heads and card titles 14px; body 13px; second lines 12.5px, labels 12px. Every number is `tabular-nums`. Cards say $90K with `brief()`, the drawer says $89,800 with `money()`.
- **Sizes.** Sidebar 232px with 32px rows; page header 56px, view tabs 40px; columns share the width from 224px; stills 116px high on a card, 148px in the drawer; drawer up to 1096px, header 48px, start side 296px; schedule blocks 68px, never under 38px a day; buttons 36px, text buttons 28px.
- **Radius.** Panel and cards 16px, a card's still 10px inside a 6px inset, drawer 20px, buttons and fields 10px, rows 8px.
- **Lines.** `border-border/70` under headers, `/60` between rows. Cards take `raise`, never a border.
- **Greys.** `--ground` behind the panel, `--well` for the one filled box in a drawer (the price) and for empty states. Quiet text on either is `text-(--quiet)`; on white it is `text-muted-foreground`.
- **Stills.** 4:3 files at 640 × 480, always through `Photo`: its frame does the cropping. `focus` says how far down to look.
- **Icons.** `@keyline-icons/react`, 16px; the current page swaps to its filled twin.
- **Dates.** Day offsets from `TODAY`, formatted in UTC. `near()` says Today, Tomorrow, a weekday, then "Apr 17".

## Patterns

- **Drawer.** From the end side; from below on a phone, where the stepper moves into its header. Over 760px it has two sides that scroll on their own; under that it is one column with the director's details last. Anything you drag inside it needs `data-drawer-no-drag` and `data-base-ui-swipe-ignore`.
- **One main button.** It is always the next stage's verb: Start research, Send budget, Greenlight it, Record payment. Two square buttons beside it, the rest in the menu.
- **Card.** Still with its countdown, title, place and dates, day ticks, faces and price, then what happens next with its icon.
- **Lists.** The same row on every page: picture, two lines, a middle that drops when narrow, a figure at the end.
- **Empty.** Say it plainly and give the number or the way on: "Nothing sent yet. As it stands it would be $42,000."
- **RTL.** Mixed text sits in `<bdi>`; the drawer, the arrows, the schedule and Shift+arrow all mirror.

## Motion

| What | How |
|---|---|
| Hover, colour | 150ms on named properties. Never `transition-all`. |
| A still on hover | grows to 1.035 over 500ms, with a real pointer only. |
| Press | `active:scale-[0.97]`. |
| A dragged card | lifts as a copy, tilts 1.5°, and flies home or into its column, 180–420ms by distance. |
| Schedule blocks | follow the hand a day at a time, 200ms. |
| Tabs, views, filters, pages | switch **instantly**; only the tab underline and the sidebar pill glide. |
| Popups | grow from `--transform-origin`, rows 18ms apart via `nth()`; a closed part stays at `opacity-0`. |

Every transform transition carries `motion-reduce:transition-none`; the board checks `stillness()` before it moves anything.

## Don't

- A colour per stage, per kind of film or per person.
- Red on anything but late money or a field that needs fixing.
- Gradients, stat cards, or grey boxes inside cards.
- `object-cover` on a thumbnail. Chrome scales it without smoothing; use `Photo`.
- A confirm dialog where Undo will do, or a modal over the drawer; forms open in place.

## Check before calling it done

1. `grep -nE "transition-all|bg-(gradient|linear)|(gray|zinc|slate)-[0-9]|ease-in\b|#[0-9a-fA-F]{3,6}\b" <new files>` finds nothing.
2. Screenshot beside the Film Pipeline page at 1440, 1280, 1024, 768, 390 and 320, light and dark.
3. Drag a card, step with J and K, drag a day across and undo it, do it again with the arrow keys; Escape closes what's open and the focus goes back to the card.
4. Reduced motion: nothing moves. `dir="rtl"` with `lang="ar"`: sidebar, drawer, stage arrows and schedule mirror.
