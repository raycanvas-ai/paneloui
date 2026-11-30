---
name: panelo-your-work-style
description: Builds new pages and parts in the Panelo My Week style (one cobalt accent on faintly cool-tinted neutrals, flat sheet on a ground, icon rail plus workspace sidebar, hairline dividers instead of shadows, dense 13–15px type, colour only where it means something, a gliding tab underline, ⌘K search, dialogs and toasts with Undo, motion on every change). Use whenever adding, restyling or reviewing a page, panel, card, chart, list, menu or empty state in this app, so it looks like it shipped with the My Week dashboard (@panelo/dashboard-pages-16).
---

# My Week style

Every new screen should look like it shipped with the My Week dashboard. Its code is the source of truth and is already in this project at `components/panelo-ui/blocks/dashboard-pages/sixteen/`. **Import its parts; never redraw them.** If this file and the code disagree, the code wins.

## The idea in seven lines

1. **One accent, four meanings.** Cobalt (`--wk-accent`) is the brand, in progress, selected and on target. Green means done, amber waiting, red risk, and everything else is grey. No rainbow: people, sidebar sections and chart series stay neutral unless their colour says one of those things.
2. **One flat sheet, the lines do the work.** A single `bg-card` surface inset on the `bg-background` ground. Regions are split by hairlines, not by shadows or tinted panels.
3. **Every mark is data.** A hatch is room left over, a bar is a share against a target. Never add a pattern, glyph or colourful summary strip just for looks: the page opens on its charts, not on a row of stat cards.
4. **Every number traces to rows.** "View all" opens Activity, and a status chip filters its list. A number you can't click through to its rows is a smell.
5. **Copy says what to do next.** Write "1 of 4 on target", not just "Team performance", and never put a green arrow on a deadline. Dates are relative to today ("Today", "Thu 12", "in 2 h").
6. **Every control has an outcome.** A button that does nothing is a bug. Search opens a dialog, creating lands you on the new row, copying says "Copied" in place, and anything you can regret (create, hand off, mute) toasts with Undo.
7. **Dense but calm.** Small type, generous line rhythm, one filled button per surface, and motion only where it explains something.

## Parts

All from `@/components/panelo-ui/blocks/dashboard-pages/sixteen/…`:

| Need | Module | Exports |
|---|---|---|
| Outline / filled / icon buttons, card, inset tile, section title, hatch fill, light/dark switch | `parts` | `outline`, `primary`, `iconButton`, `panel`, `tile`, `sectionTitle`, `hatch`, `ThemeToggle` |
| People | `parts` | `Face` (photo or toned initials), `FaceStack` (cut-out overlap with names for screen readers) |
| Status ring (8 dashes, share lit, count inside) and kind pill | `parts` | `Ring`, `KindPill`, `Count` |
| Icon rail and projects panel (desktop column and phone drawer) | `sidebar` | `IconRail`, `ProjectsPanel` |
| Overview charts and the filtered activity list | `overview` | `Summary`, `ActivityFeed` |
| A list of one person's items, by status, with chips | `work-list` | `WorkList` |
| A teammate's card with facts, sprint meter, next up, a message composer, hand-off and AI recap | `profile` | `ProfilePanel` |
| Shared state and actions (`openIssue`, `newIssue`, `invite`, `search`, `toast`, `handOff`, unread), the toast host, the copy-in-place button | `app` | `WorkContext`, `useWork`, `useToasts`, `CopyButton` |
| ⌘K search over issues, people, places and actions | `search` | `SearchDialog` |
| New issue and invite forms | `dialogs` | `NewIssueDialog`, `InviteDialog` |
| Tones (`accent`, `soft`, `green`, `amber`, `red`, `neutral`), people, statuses, seed issues | `data` | `solid(tone)`, `people`, `STATUSES`, `seedItems`, `relationOf`, `focusRing` |

`index.tsx` is the shell to copy for a new screen.

## Theme

```tsx
// index.tsx: the palette lives on the root, the tint one level down so it reaches every bg-card and ring-card.
const palette = { '--wk-accent': 'var(--tone-blue-solid)', '--wk-paper': 'var(--card)', '--wk-ground': 'var(--background)' }
const tinted = {
  '--card': 'color-mix(in oklab, var(--wk-paper) 98.5%, var(--wk-accent))',
  '--background': 'color-mix(in oklab, var(--wk-ground) 96%, var(--wk-accent))',
}
<div className="h-svh" style={palette}><div className="flex h-full … bg-background" style={tinted}>…</div></div>
```

- Re-theme the whole page by changing `--wk-accent` (e.g. `var(--tone-violet-solid)`). Never hard-code a hue in a part; use `solid('accent')` or `var(--wk-accent)`.
- `soft` is the accent mixed 42% into the card: use it for the accent's second series (Planned beside Logged).
- Text in a tone is the tone mixed ~62–66% toward `--foreground`, so it darkens on white, lightens on black and clears 4.5:1 in both.
- No colour gradients anywhere (no mesh, radial or linear washes, including banners and AI cards). Covers and cards are flat tints (`bg-foreground/[0.04]`) with an SVG dot-grid pattern; meters and the logo are solid accent.
- `ThemeToggle` flips `dark` on `<html>` and remembers it in `localStorage` (`panelo:theme`). It suppresses every other transition for one frame so the swap snaps, while its own sun and moon cross-fade (scale 0.25 → 1, blur 4px → 0, 300ms on `cubic-bezier(0.2,0,0,1)`). In an app with `next-themes`, call `setTheme` there instead.

## Shell

```tsx
<div className="flex h-svh overflow-hidden bg-background text-foreground">
  <div className="hidden lg:block"><IconRail /></div>                     {/* 56px */}
  <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-card lg:my-1.5 lg:me-1.5 lg:rounded-xl lg:ring-1 lg:ring-border/70">
    <header className="flex h-[58px] shrink-0 items-center gap-3 border-b border-border/70">{/* breadcrumb · search · actions */}</header>
    <div className="flex min-h-0 flex-1">
      <aside className="hidden w-[214px] shrink-0 border-e border-border/70 lg:block"><ProjectsPanel … /></aside>
      <main className="min-w-0 flex-1 overflow-y-auto">
        {/* h-11 page header, h-[46px] underline tabs, then px-[22px] py-5 content */}
      </main>
      <aside className="hidden w-[340px] shrink-0 border-s border-border/70 xl:block">{/* context card */}</aside>
    </div>
  </div>
  {/* <1024px the projects panel is a left Sheet; <1280px the context card is a right Sheet */}
</div>
```

- **Rail:** 32px targets, `rounded-[9px]`, current one `bg-foreground/[0.08]`. A tooltip names every icon. Brand tile on top; help, alerts and account at the foot.
- **Workspace sidebar (214px):** a workspace switcher (accent mark, name, member count, ⇅ menu) and the fold button; a full-width **New issue** with its `C` key; Inbox (accent unread pill), My week (live count), Drafts, Notes; Projects, each a monogram tile that folds open to a hairline tree (Issues, Sprints, Roadmap, Docs, Triage); Get started links; a quiet trial card. Folding it animates its width to 0 (`inert` while closed) and hands focus to the Show button.
- **Top bar:** the breadcrumb sits over the panel column (fixed width, so it never jumps when the panel folds). Search is a field-shaped button (max 390px) that opens the ⌘K dialog. Then the theme toggle, Export (a menu of formats), Share (copies, says Copied) and the one filled button, **Invite**.
- **Page header:** 44px: an icon, a 15px title and today's date in muted 13px. Live signals (updated time, viewers, Live dot) go at the end.
- **Tabs:** underline only: 13.5px, an icon at 70% that goes full when selected, and one 2px bar that glides to the selected label (`TabBar` measures the label against the list; the first measure lands without a slide). Panels switch instantly. No pills.

## Values

- **Type:**
  - Section titles 15px semibold `tracking-[-0.01em]`; card titles 14px.
  - Rows and body 13.5px; meta 12–12.5px; labels 11px uppercase `tracking-[0.06em]`.
  - Display numbers 30–34px semibold, `tracking-[-0.02em]` to `-0.03em`. Every number is `tabular-nums`.
- **Greys:** always `foreground` at an alpha, never a palette grey.
  - Inset tiles `0.035`, hover `0.03–0.05`, selected nav `0.07–0.08`.
  - Hairlines `border-border/70`; tile edges `ring-border/50`.
- **Colour:**
  - `solid(tone)` for marks. A figure on an accent bar is the accent deepened (`color-mix(… 24%, black)`), never white.
  - Pills are a 13% wash with the tone's ink. Faces without a photo get a faint 18% tint of their person's hue; that hue is identity, never meaning.
  - Red is `--destructive`, used only for risk. Sidebar section icons and upcoming icons are grey; only the next event takes the accent.
- **Radius:**
  - Controls `rounded-lg`; cards `rounded-xl`; tiles `rounded-[10px]`; icon tiles `rounded-[9px]`.
  - The AI card is `rounded-[14px]`. Pills, faces and dots are `rounded-full`.
  - Nested corners follow outer = inner + padding.
- **Depth:** flat. `shadow-xs` on raised controls only, `shadow-lg` on popups and the chart bubble. Static surfaces get no shadow.
- **Spacing:**
  - Content `px-[22px] py-5`, `px-4` on phones.
  - Sections `gap-5`; chart cards `p-5`.
  - Card grids `gap-3`/`gap-4`.
- **Icons:** `@keyline-icons/react`. Use stroke for chrome and actions, and `/fill` for nav, status and stat glyphs (fill marks a thing; stroke marks an action). `size-4` by default, 17–18px in the rail and on stat glyphs, `size-3.5` in dense rows. Decorative icons are `aria-hidden`.

## Patterns

- **Status ring:** `Ring` marks a single row's progress (the work list).
- **Day columns (Sprint hours):** one column per working day, each a fixed capacity tall on a hatched track. Spent fills from the bottom in the accent and booked sits on it in `soft`. Today gets an accent ring and the label "Today". A single readout line under the big number reads the sprint, or the day you point at (fixed height, `aria-live`). Others dim to 40% on hover; heights glide on a sprint switch.
- **Ranked bars (Delivery):** one row per person, best first: face and name, a hatched track with the bar to their share (accent at or over goal, quiet grey under), the figure inside the bar (or just past it when the bar is short), and the change on last sprint at the end (green ↑ only for growth). One dashed goal line runs through every row, positioned once over the list. A footer names the goal and what the change compares to.
- **Activity rows:** a face, a sentence with the names in `font-medium` and the rest at `text-foreground/85`, meta, a `KindPill` in a fixed column, and `•••`. On phones the pill drops under the text.
- **Filters:**
  - Segmented filters over a list are `Tabs` (the content really changes), styled `bg-foreground/[0.05] p-[3px]`.
  - Chip filters over rows are `aria-pressed` buttons that fill with ink when on.
- **Pickers:** `DropdownMenuRadioItem … closeOnSelect`. A range or project picker closes when you pick.
- **Context card:**
  - A flat dot-grid cover with the face overlapping it by 46px and a 4px `ring-card`.
  - A name with an accent verified glyph, then the handle, role and an Online pill.
  - Three equal outline actions, then fact tiles in a `dl` ("Local time · CET 16:20 +1 h", not a bare time).
  - The sprint meter is solid accent, a ringed knob where it stops, and one tick per open item.
- **AI card:** a flat 2.5% tint with a dot-grid corner, a sparkle tile and the filled action. The answer writes itself in a `role="status"` line, and the button keeps its width as its label swaps.
- **Empty state:** two centred lines (14px medium, 13px muted) and the next step: a text button that clears the filter, or **New issue** when the list is simply empty. No illustration.
- **Search dialog:** top-anchored at 12vh, 620px, `rounded-[14px]`. A 52px field (combobox with `aria-activedescendant`), then groups (Due today when empty; Issues, People, Actions, Go to when typing) of 40px options with the match in semibold and ↵ on the active row. The footer carries key hints and the result count (`role="status"`). Arrows wrap, Enter runs, and only real pointer movement moves the highlight. No hits offers "Create issue “…”". It closes first, then acts once it has faded out (`onOpenChangeComplete`), so a form it opens comes in after it, never over it.
- **Forms (dialogs):** 460px, title 16px and a one-line description saying what happens next. Labels sit above fields; choices are radio pills over native radios. Enter submits; the primary is disabled until the form can succeed; errors are a sentence under the field (`aria-invalid`, `aria-describedby`) and focus stays there.
- **Toasts:** one at a time, bottom centre, ink on paper, a check in the accent. It says what happened with the ID ("FN-53 created in iOS app") and offers Undo when it can. 4.5s, paused while pointed at.
- **Unread:** a 6px accent dot in the row's gutter and full-strength text; opening the row marks it read and the dot fades.

## Motion

Every change of place or state moves; nothing pops. Two curves: `cubic-bezier(0.23,1,0.32,1)` for UI responses, `cubic-bezier(0.77,0,0.175,1)` for things moving across the screen.

| What | How |
|---|---|
| Hover, colour | 150ms on `background-color`/`color`/`opacity`. Never `transition-all`. |
| Press | `active:scale-[0.97]`; `0.94–0.95` for small icon targets. |
| Sidebar fold | `width` 214 → 0 over 300ms on the in-out curve; the page slides over; the Show button scales in where it was. |
| Tab change | the underline glides (`translate`, `width`, 300ms). The panel itself switches **instantly**: no fade, no rise. |
| Filter change | rows swap in place, instantly. Never re-key the list to replay an entrance. |
| Data change | bars change height and colour over 500ms; the bubble glides between bars (`left`, `bottom`); sprint shares slide (`flex-grow`). |
| Folds | `--collapsible-panel-height` over 250ms open, 200ms close; chevrons rotate with them. |
| Dialogs | 200ms opacity and scale from 0.96–0.98 (search also rises 6px); exit in 150ms. One page dim (`bg-black/25`, `dark:bg-black/55`, 200ms) sits behind all three and stays up while search hands off to a form (`onHandOff`); each dialog's own backdrop is cleared with `overlayClassName`. ⌘K does nothing while a form is open. Sheets slide themselves. |
| Toast | rises 12px in 250ms, sinks 6px out in 150ms; a toast replacing a visible one changes in place. |
| Jump to a row | the row tints in the accent in 200ms and fades over 1.4s; it scrolls into view smoothly. |
| Copy | icon and label cross-fade to Copied (scale 0.5 → 1, 200ms) in a fixed-width cell. |
| Theme | the toggle's sun and moon cross-fade; every other transition is frozen for one frame so the swap snaps. |
| Live dot, recap | a slow 2s ping; the recap types out word by word. |

Every transform transition carries `motion-reduce:transition-none` (the recap then appears at once and the ping hides). Nothing animates on every keystroke: the search results update instantly.

## Don't

- Shadows on cards, tinted card backgrounds, or a second filled button in the same surface.
- A second accent, a colour per person or per series, or a hue that isn't `--wk-accent` or one of the four meanings.
- Colour gradients of any kind, patterns that encode nothing, or palette colours and raw hex outside brand marks.
- A green arrow on anything that isn't growth.
- A control with no outcome, a toast without the ID it's about, or a destructive action without Undo.
- Enter or exit transitions on content that swaps (tab panels, filtered lists, re-keyed blocks). UI SDK and Base UI keep a panel mounted through its exit transition, so a fade stacks the old panel over the new one and the page jumps; a remount with `starting:opacity-0` blanks the area for a frame. Both read as the UI dropping out. Animate the indicator, not the content.
- A full-page backdrop blur on frequent dialogs (⌘K, quick forms): it reads as the whole UI going away and coming back.
- Copy that describes the UI instead of the work ("Click here to view items"): say what happened or what's next, with real IDs, names and relative dates.
- White text on light fills; colour as the only signal (every tone has a label, number or icon beside it).
- Measuring an element whose size your own state changes (it loops). Use container queries or measure a stable ancestor.

## Check before calling it done

1. Run `grep -nE "shadow-(sm|md|lg|xl)|transition-all|(gray|zinc|slate)-[0-9]|ease-in\b|#[0-9a-fA-F]{3,6}\b" <new files>`. Every hit needs a reason: `shadow-lg` is for popups only, and hex is for brand marks only.
2. Screenshot the new page beside My Week at 1440, 768 and 390, in light and in dark (use the page's own toggle). Compare the hairlines, the 13.5px rhythm and the card padding, and check that colour appears only where it means something.
3. Click every control: each one does something visible. Every number opens the rows it counts, and every regrettable action offers Undo.
4. Tab through it: every control is reachable, focus shows, and Escape closes popups and sheets.
5. Turn on reduced motion: nothing moves. Then set `dir="rtl"` and `lang="ar"`: the rail, panels, bubble and meters mirror.
