---
name: panelo-appointment-calendar-style
description: Builds new pages and parts in the Panelo Appointment Calendar style (a 248px workspace sidebar on the page ground with a location switcher, search and grouped nav; one white sheet with hairline regions; flat status-tinted bookings with a 2px edge; a popover whose status bar folds open a chip grid; a docked waitlist of raised cards with black Book Now buttons; one accent, --ap-accent; 13–14px type). Use whenever adding, restyling or reviewing a booking, schedule, waitlist, client or staff screen in this app, so it looks like it shipped with the Appointment Calendar (@panelo/calendars-4).
---

# Appointment Calendar style

Every new screen should look like it shipped with the Appointment Calendar. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/calendars/two/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea

1. **Grey ground, one white sheet.** The sidebar sits on `bg-background`; the work is one `bg-card` sheet (inset 6px, `rounded-xl ring-1 ring-border/70` from 1024px). Regions split by `border-border/70` hairlines, never tinted panels.
2. **One accent.** `--ap-accent` (default: the theme's cyan darkened to 4.5:1 for white) marks primary buttons, today, the active view, the selected nav row. Text on it is `--ap-accent-ink`. Set both with `accentVars(accent)` on the root.
3. **Colour means status.** Booking fills, the popover's status bar and the chips use the status tone (or service/staff via `colorBy`). Nothing else is coloured. Flat tints only: **no gradients**.
4. **Behaviour keys off a status's `kind`** (`booked`, `completed`, `no-show`, `cancelled`), never its id, so statuses are data.
5. **Every string and format is a prop.** Text from `labels` (`defaultLabels`), dates, times and money from `formatter(locale, currency, hour12)`.

## Parts

All from `@/components/panelo-ui/blocks/calendars/two/…`:

| Need | Module | Exports |
|---|---|---|
| The whole page (shell + calendar) | `app` | `AppointmentsPage` |
| The calendar alone, no shell | `scheduler` | `Scheduler`, `SchedulerProps` |
| Workspace sidebar and its lists | `sidebar` | `Sidebar`, `NAV`, `LOCATIONS`, `FOOTER` |
| Booking popover body, avatars | `appointment-card` | `AppointmentCard`, `Avatar`, `CardCtx` |
| Waitlist column | `waitlist` | `WaitlistPanel`, `tabOf` |
| Colour | `lib` | `tone`, `tint`, `fill`, `edge`, `solid`, `inkOn`, `ink`, `toneFor`, `accentVars`, `DEFAULT_ACCENT` |
| Motion tokens | `lib` | `press`, `pressSmall`, `popup`, `fold`, `glide`, `hue`, `travel`, `focusRing`, `still` |
| Dates, format, labels, state | `lib` | `startOfWeek`, `lanes`, `formatter`, `defaultLabels`, `useControllable` |
| Types and samples | `data` | `StatusDef`, `Appointment`, `WaitlistEntry`, `Service`, `Staff`, `Customer`, `STATUSES`, samples |

## Customising

`Scheduler` (and `AppointmentsPage`, which forwards everything) takes: `statuses`, `staff`, `customers`, `services`; controlled or default `appointments`, `waitlist`, `view`, `date` with `on…Change`; `views`, `colorBy`, `accent`, `openHours`, `closedDays`, `slotMinutes`, `hourHeight`, `weekStartsOn`, `locale`, `currency`, `hour12`, `labels`, `stats`, `history`, `waitlistPanel` (`open` / `closed` / `off`), `renderAppointment`, `onBook`, `onUpdate`, `onRemove`, `headerStart`, `now`, `shortcuts`. The page adds `nav`, `footer`, `locations`, `defaultLocation`, `defaultNav` and their callbacks.

## Values

- **Type.** Page title 21.5px semibold `-0.015em`; panel titles 17px; rows and controls 13.5–14px; meta 12px; group labels 11px uppercase `tracking-[0.06em]`. Every number and time `tabular-nums`, times in `<bdi>`.
- **Radius.** Controls `rounded-lg`; cards, popovers, the sheet `rounded-xl`; bookings 5px; avatars and handles `rounded-full`.
- **Greys.** `foreground` at an alpha: filled fields `0.045`, hover `0.05`.
- **Bookings.** `fill(tone)` with an `edge(tone)` 2px bar; selected = `solid(tone)` with `inkOn(tone)` text; cancelled = strike + 55% opacity.
- **Icons.** `@keyline-icons/react` stroke for chrome, `/fill` for service glyphs, the dock and status. `size-4`, `size-3.5` in dense rows.

## Motion

| What | How |
|---|---|
| Hover, colour | 150ms on named properties. Never `transition-all`, never `ease-in`. |
| Press | `press` (0.97), `pressSmall` (0.95) on icon buttons ≤ 40px. Booking cards don't scale. |
| Popups | `popup`: scale 0.96 from `--transform-origin`, 150ms in, 100ms out, closed parts stay at opacity 0. One popover re-anchors between bookings; it never closes and reopens. |
| Status change | `hue`: status bar, booking fill and edge recolour in one 200ms beat. |
| Status grid, stats | `fold` (250ms open, 200ms close), chevron rotates with it. |
| View pill, waitlist tabs | `glide`; no slide on first paint. Panels and lists swap **instantly**. |
| Sidebar, docked waitlist | `travel` width fold, 300ms open, 250ms close; overlay slides with translate. |
| Book Now | the card collapses (200ms), the new booking flashes a ring (200ms on, 1400ms off), a toast offers Undo. |
| Keyboard | anything started from the keyboard is instant (`data-kbd` on the root). |

## Check

At 1440, 1024, 768 and 390, light and dark, RTL (`dir="rtl" lang="ar"` on the root), and with reduced motion. `grep -nE "transition-all|ease-in[^-]|gradient\(" ` over your files should find nothing but the hour hairline and the off-hours dot grid.
