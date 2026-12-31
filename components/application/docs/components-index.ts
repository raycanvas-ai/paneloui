/**
 * The catalogue: the Panelo components (components/panelo), grouped by the
 * block categories of the Panelo registry. Plain data, shared by the
 * landing, the docs sidebar, the /components index and each item's page.
 */

export type Entry = {
  name: string;
  href: string;
  description: string;
  tier: "free" | "pro";
  status: "shipped" | "planned";
  /** The registry item of a skill that teaches the reader's agent this page's style (its `skill/` folder). Pro skills ship to registry-pro, free ones to public/r. */
  style?: string;
};

/** How a section previews its entries: a live demo, a scaled chart, or a whole screen from /preview/[slug]. */
export type SectionKind = "chart" | "screen";

export type Section = {
  /** The registry's category slug, also the section's anchor on /components. */
  id: string;
  title: string;
  blurb: string;
  kind: SectionKind;
  entries: Entry[];
  /** Halves the column count: a whole app screen is unreadable at a third of the width. */
  wide?: boolean;
};

const free = (name: string, slug: string, description: string, style?: string): Entry => ({ name, href: `/components/${slug}`, description, tier: "free", status: "shipped", style });
const pro = (name: string, slug: string, description: string, style?: string): Entry => ({ name, href: `/components/${slug}`, description, tier: "pro", status: "shipped", style });

export const COMPONENT_SECTIONS: Section[] = [
  {
    id: "analytics",
    title: "Analytics",
    blurb: "Analytics dashboards, KPI overviews and portfolios.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Overview Analytics Dashboard", "dashboard-pages-3", "Overview dashboard with revenue, orders and new-customer stat cards, bar sparklines, and an interactive pixel-mosaic sales-trend chart."),
      pro("Marketing Analytics Dashboard", "dashboard-pages-12", "Marketing report: a headline that says what changed, four KPIs that redraw a dot-matrix chart against the previous period with campaign markers, a ranked channel ledger, a dot-matrix pipeline and a lead inbox with AI scores. One range drives every number."),
      pro("Bookkeeping Overview", "dashboard-pages-20", "A small business's month in its app shell: a sidebar with a business switcher, pages in labelled sections, an inbox that counts down and a plan card with a usage meter; the month's figures in one strip with six-month sparklines; cash flow by month across the page, bars that fade to the baseline and read out in the header as the pointer or arrow keys move over 3, 6 or 12 months; then the latest transactions, filterable to the ones that need you, beside the close account by account as a 50-tick meter with who signs. Beside it an assistant: a brief whose next steps you answer in one press (each books its row, ties out its account and counts down the questions everywhere), answers that stream, a suggested question, attachments and stop. The period picker drives every figure; the assistant becomes a sheet below 1280px and the sidebar a drawer below 1024px. Set in Inter, with Keyline stroke icons.", "bookkeeping-style"),
      pro("Stock Research", "dashboard-pages-21", "A stock as a record in a research app, in its app shell. The sidebar is an icon rail beside a workspace panel: search (⌘K), places with counts, favourites and watchlists with each stock's move today, lists you create in place, and a market card with the index's session; the panel folds away and both become a drawer on phones. A floating panel steps through the open watchlist. The record column shows the company with Ask, alert, note and add-to-list actions, its details, key stats with day and 52-week ranges, and the lists it is on with return since added and conviction stars. Tabs: an overview with AI highlights, upcoming earnings, analyst consensus, the price chart (one day to all time, line or candles, compare, image and CSV), a stacked activity card, news and bull and bear issues; an activity feed of filings, trades, analyst moves and your notes, filtered by kind; news, financials, holders and daily prices. Ask opens a side sheet that streams answers from the record. Every figure comes from one seeded price history. Set in Inter, with Keyline stroke icons", "stock-research-style"),
      free("Social Overview", "stats-1", "Social media KPI page: a stat card per channel with week-on-week change, a revenue area chart with hover and keyboard readout, audience by location, age and gender, a posting week with post cards, and per-post insights. Date range, CSV export, Keyline icons."),
      free("Dashboard Overview", "stats-2", "Social dashboard: a goal gauge with a segment per channel, channel cards, follower share and a year of engagement with a split readout, a day-by-hour activity heatmap with channel filters and a named peak, audience by age and a dot-matrix world map by country."),
      free("Crypto Portfolio", "stats-3", "Crypto portfolio page: tickers, market leaders by volume, a portfolio line with a scrubber and readout, a markets table with search, filters, sort, trend window and CSV export, a live balance with deposit, withdraw, swap and transfer, top assets and a gainers watchlist."),
    ],
  },
  {
    id: "tables",
    title: "Tables",
    blurb: "Data tables with sorting, filtering and pagination.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Spreadsheet Version History", "dashboard-pages-25", "A spreadsheet with a git-style history, in its app shell. The version history panel draws every version as a dot on its branch's lane; hovering one shows who, when, why and how many figures moved, and one card glides from row to row. Open a version and the sheet goes back to it: cells that went up or down tint in the order the change reached them, the key figures count to their old values, and a panel lists each edit before and after. The workbook is live: a formula bar with clickable references, arrow keys, paste, sheets that read each other and a deal model that recalculates as you type. Edits wait on a dashed line until you commit them; cut a branch, preview a merge, restore any version or Undo. Search and branch filters, a sidebar of deals and models with + to name one in place, a rail on ⌘., drawers on small screens. Keyline icons.", "spreadsheet-history-style"),
      pro("Knowledge Hub", "dashboard-pages-24", "What an organisation's AI agents know, in its app shell. An icon rail and a collections panel (shared and per-agent, with a search and the index's fill) beside a table that groups sources by kind: apps, files, websites, Q&A pairs and databases, each with its own columns. Sources sync with a live ring, fail with a reason and a fix, and open in a side panel that expands to the whole page. Add source connects an app, uploads or drops files, crawls a site or takes a Q&A pair; Ask runs a retrieval test and opens the passage it found. Bulk sync, attach to agents, move and delete with Undo.", "knowledge-hub-style"),
      pro("Agent Fleet", "dashboard-pages-23", "A team's AI agents as a tree table, in its app shell. The sidebar has a workspace switcher, pages in labelled groups with G-then-key jumps, a live incident count, a + that adds knowledge sources, the fleet's credits as a tick meter and an account menu with dark mode; one pill glides to the open page, and the sidebar folds to a rail (⌘.) or becomes a drawer below 1024px. The page has team tabs under a gliding pill with a + that names a team in place, a scope menu (all, mine, archived), search on /, a status and owner filter with counts, and column and expand controls. Each agent is a name chip; its sub-agents unfold on curved branches, 30ms apart. A red corner on the chip marks an agent that needs you, and its hover card shows the task conditions: what failed, how many tasks it hit, credit usage and the fix. Rows show status, a week of runs as stacked bars (failures in red), credits against the limit, owner and last run. Rows are pinned while the columns scroll, sort with a glide, and take arrow keys. Each row's menu fixes, runs, pauses, duplicates, moves or archives it with Undo, and picked rows share a bar that rises from the foot. Keyline icons.", "agent-fleet-style"),
      pro("Business Partner CRM", "dashboard-pages-4", "CRM dashboard with a navigation sidebar and a dense data table plus selection, filter and sort toolbar."),
      free("Records Table", "tables-2", "Database-style records table for any row type: saved views, column filters, header sort, search, row selection, drag to reorder, pages, CSV export and live presence. Pinned first column on small screens, Keyline icons."),
      free("Task Table", "tables-1", "Project task table with search, filters, sort and per-group pages: an Overview of grouped project panels, a List and a classic Table view with sortable columns. Container-responsive, Keyline icons."),
      free("Audit Log", "tables-3", "A store's audit log in its app shell: a settings sidebar that folds away and becomes a drawer on phones, and a top bar with back, forward and tabs, the log plus a tab for each record you open from it, showing that record's own history. Filters by activity type with counts, author and range, a search on /, each change as a sentence with a chip whose dot says what it meant, rows you select and export as CSV, a pager and page sizes. Below 1280px the author and time fold under each sentence. Keyline icons.", "audit-log-style"),
      free("Sales Pipeline", "tables-4", "A sales team's pipeline in its app shell. Every deal is a block in one strip, as wide as its value and filled to its chance of winning, so the solid part is what's likely to land; blocks travel when a deal changes stage. Under it, a table with tabs, filters, grouping with sums, sorting, inline stage changes, bulk actions and CSV export. A deal opens beside the table with its stage path, next step, contacts, activity and notes. Inbox, Companies, Contacts, Tasks and Forecast pages, a territory switcher that recounts everything, saved views, search on ⌘K, a new-deal form and Undo. Responsive to 320px. Keyline icons.", "sales-pipeline-style"),
    ],
  },
  {
    id: "workflows",
    title: "Workflows",
    blurb: "Workflow builders and AI automation.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Automation Studio", "dashboard-pages-26", "A workflow builder you can run, in its app shell: an icon rail beside a side panel of flows, templates, variables, tables, connections and versions. The flow is typed cards on a dotted canvas you drag, pinch or zoom, with a map: triggers, logic, AI, apps and tables, and branches wired by yes and no, in ink and one accent. Drag a step in from the library, press A, press any wire to add between two steps, or pull a new wire out of a card. Run test plays a sample through step by step: the wires it takes light up with their timings, the path not taken fades, and a failed step says why. Every run is kept, with a timeline, logs and data under the canvas, and pressing one lays it back over the flow. The settings panel follows the chosen step: model, creativity, a prompt with variable chips on {, an output schema you reorder, where it goes next and what to do on failure; Run this step tries it alone. Runs and Insights are their own views. Undo and redo, tidy up, a draft that counts its changes until Publish, and versions to go back to. Panels become a drawer and a sheet on phones. Keyline icons.", "automation-studio-style"),
      pro("AI Workflow Builder", "dashboard-pages-2", "AI workflow builder with chat-driven automation thread, workflow preview tabs, node-graph editor, and sample output table."),
      pro("AI Agent Builder", "dashboard-pages-22", "An AI agent's page in its app shell: a sidebar with a workspace switcher, search on / or ⌘K, pages, agents with a status dot each (live, new result, active, paused), a + that names a new agent in place, usage and a card that connects more apps. The run thread pins your prompt with Stop, streams the work log (memory, then each tool, every step folding open to what it got), sub-agents and skills, a Thinking clock with tokens, then folds into Worked for 1m 12s over an answer with a deals-at-risk table against a risk line, Copy and Post to a channel. Beside it the agent's canvas, on a dotted board you drag, pinch or zoom: Schedule, Trigger, Channels and Memory wired into the agent, Tools, Sub-agents and Skills wired out, each group folding and taking a +. While a run plays, the groups it uses are outlined, their wires flow and each tool spins then checks; hovering a tool lights its step in the thread. Edits count toward Publish. The canvas becomes a sheet below 1280px and the sidebar a drawer below 1024px. Keyline icons.", "agent-builder-style"),
      pro("Workflow Builder", "dashboard-pages-10", "Node-based workflow builder: icon rail, searchable node library, a pan-and-zoom canvas with draggable nodes and live edges, and a settings panel that follows the selection."),
      pro("AI Automation Dashboard", "dashboard-pages-11", "AI workflow-automation dashboard with stat cards, an active-workflows table, a templates carousel, and an Ask AI assistant panel."),
    ],
  },
  {
    id: "projects",
    title: "Projects",
    blurb: "Project overviews, project docs and task boards.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Project Portfolio", "dashboard-pages-27", "Every project on one page, for teams whose projects wait for the same thing: here twelve wind farms and one crane, in an app shell. Its title is the number that matters, how many are late, with the days and the income behind it. The four tightest sites sit side by side, a mark for every day up to the promised date and past it, each with a button that puts it next in line. The timeline draws work in light blue, the crane in solid blue, waiting as a thin line and lateness in red, and the crane's route steps from site to site; point at the dates or use the arrow keys and the crane travels with the day. Drag a site up the queue and every date, card and cost moves with it. Catch up compares today's plan with a better order or a second crane by total cost, and trying one shows the whole page with it before you decide. A site opens beside the timeline: days of work to change, notes, a new promise. Cranes shows where each one is, the wind that stops it and its bookings; Crews shows who is booked in two places at once. Add sites and builds, filter by region, sort, ⌘K search, CSV export, and undo for every change. The site panel becomes a sheet below 1280px and the sidebar a drawer below 1024px. Keyline icons.", "project-portfolio-style"),
      pro("Hiring Pipeline", "dashboard-pages-29", "Everyone you might hire, from first call to offer, in an app shell. Across the top every candidate's face stands on one big line from No to Yes: point at someone and the people who met them walk out to their own places, or look through one interviewer's eyes and everyone moves to where that person put them. Under it each stage has a tinted pill, a count and a tick meter, and its cards carry the panel's scores, the next conversation, who sent them and what they want. What waits on you is done right on the card: place your face, pick a time, say no or make an offer. Everyone else's scores and notes stay hidden until yours is in. A candidate's page has five lines to score by pointer, touch or arrow keys, and an activity panel with tabs. Compare ranks everyone, strongest first, and Interviews lists the days ahead. Cards drag between stages, a no can be brought back and everything can be undone. / finds and filters, N adds someone, J and K walk through them and ⌘Z undoes. The stages stack and swipe on small screens, the panel becomes a sheet below 1280px and the sidebar a drawer below 1024px. Keyline icons.", "hiring-pipeline-style"),
      pro("Project Overview Dashboard", "dashboard-pages-5", "Project dashboard with a collapsible sidebar, breadcrumb bar, project hero, section tabs and a two-column overview."),
      free("Film Pipeline", "dashboard-pages-31", "A small film studio in its app shell, from the first pitch to the last day of the shoot. The board has a column per stage and every film leads with a still; until there is one, the card is its logline. Open a film and a drawer slides over the board with the whole of it, and the arrows on its edge step through the column without closing anything. The schedule is drawn to scale: drag the train between two places and a day moves across while the budget follows, or press a place to clear it. A moved day marks the budget out of date and offers to send a new one. Stages are a path of arrows, with email updates, calls, budgets, payments, notes and things to do under it. Drag cards with the mouse or move them with Shift and the arrow keys, see the same films as a list or across the year, and find directors and payments on their own pages. / finds, N adds a film, J and K step, and everything can be undone. On a phone the drawer comes up from below. One accent re-themes the page. Responsive to 320px. Keyline icons.", "film-pipeline-style"),
      pro("Fintech Project Page", "dashboard-pages-6", "Project page with a workspace sidebar, project document, properties panel and a filterable timeline."),
      pro("Issue Tracker", "dashboard-pages-14", "A team's issues grouped by status in an inset panel: filters as editable chips with a menu per field, a quick filter by person, status, priority and assignee changed in place, sub-issues that fold under their parent, blocking relations and a hover card per issue.", "issue-tracker-style"),
      free("My Week Dashboard", "dashboard-pages-16", "One person's week in an icon rail and workspace sidebar: sprint hours, delivery against a goal and the latest activity, issues on you, opened by you and watched, a teammate card with message and hand-off, ⌘K search, new-issue and invite dialogs, toasts with Undo, a light/dark toggle and motion on every change. One accent re-themes the page. Keyline icons.", "your-work-style"),
      pro("Task Board Dashboard", "dashboard-pages-9", "Task overview with a greeting, AI announcement, four stat cards, board view tabs and a drag-and-drop kanban with keyboard moves."),
    ],
  },
  {
    id: "calendars",
    title: "Calendars",
    blurb: "Calendars, schedules and agenda views.",
    kind: "screen",
    wide: true,
    entries: [
      free("Home Care Schedule", "dashboard-pages-13", "Home-care dispatch board: caregivers on a timeline with live status, drive times and a now line, visit cards, day and week views, area filters and new visits with clash checks."),
      pro("Time Tracking Calendar", "calendars-1", "Time-tracking week: log entries from a top bar, drag to move or resize, click or drag to add, labels, favourites, search, and a Customize panel that remembers your layout."),
      pro("Issue Calendar", "calendars-2", "Month and week calendar of issues: multi-day spans, drag to reschedule or stretch, a category panel you can drag from, tick-off sync, filters, search and a phone agenda."),
      free("Planner Calendar", "calendars-3", "Week planner with a to-do sidebar: day, week and month views, a live now-line and next-up card, event cards with members, join link and replies, click-to-add events and a month picker. Sidebar folds to a drawer, Keyline icons."),
      free("Appointment Calendar", "calendars-4", "Booking calendar for studios, salons and clinics, in its app shell: a workspace sidebar with a location switcher and search that folds away and becomes a drawer on phones; day, week, month and staff views, status and staff filters, stat cards with week-on-week trends, click-a-slot booking with a hover ghost, an appointment popover whose status bar folds open six status chips, and a docked waitlist with Waiting, Expired and Booked tabs, Book Now and auto-fill with Undo. Statuses, services, staff, hours, accent, locale, currency and every label are props, and the calendar also works without the shell. Keyline icons.", "appointment-calendar-style"),
    ],
  },
  {
    id: "inbox",
    title: "Inbox",
    blurb: "Team inbox with threads, replies and a details panel.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Team Inbox", "dashboard-pages-7", "Team inbox with an icon rail, searchable conversation list, threaded conversation with reply box and a details panel."),
      pro("Activity Log", "dashboard-pages-30", "Everything that has happened, with the thing itself in every entry, in an app shell. The demo is a small record label a month before an album comes out. A new mix plays right in the log: drag its waveform, switch between the last mix and this one at the same second, and read comments pinned to the moment they are about. Voice notes write themselves out as they are said, three covers wait to be picked, sessions sit in a stack that deals itself out, and requests turn into what you decided with Undo beside it. Pick a cover, approve a mix or move a date and the panel beside the log follows: the cover (which moves to the music), the songs, who is on it and what is coming up. Press any song or date and the panel becomes its history. The sidebar reads the same log by what waits on you, mentions, release or person, a pill keeps the day in view, and a small player follows you when you scroll away. Space plays, N writes, / finds and ⌘Z undoes. The panel becomes a sheet below 1280px and the sidebar a drawer below 1024px. Keyline icons.", "activity-log-style"),
    ],
  },
  {
    id: "chat",
    title: "Chat",
    blurb: "Team chat with channels, threads, calls and an AI catch-up, an AI agent chat whose work streams live, and a content studio that writes from a recording.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Team Chat", "dashboard-pages-15", "A team chat channel beside an icon rail and chat sidebar: messages with meeting, file and code attachments, a call event, threads that fold open, quick reactions, an AI catch-up of the day, and tabs for the channel's team, docs, meetings and projects."),
      pro("Floor Plan Assistant", "dashboard-pages-28", "Ask about a floor plan by pointing at it, in an app shell. The plan fills the stage and the composer floats over it: its tray holds the files a question reads as tabs above the text, or as cards below it, and resting on a tab shows what is inside. Circle or box a part of the plan and it drops into the tray as an attachment you can ask about. The demo is a team of 48 moving office: the assistant reads the brief and the headcount, counts every desk, and answers in one figure, 44 of 48 people have a desk, with a mark for each seat and the missing ones in red. What it suggests is drawn on the plan in dashed blue with its price, so you can untick a room, then add the desks with one button. The sidebar draws every layout small, keeps each question with what it still needs, and shows what the open layout costs. Switch layouts and the walls glide to their new places. Brief sets people, seats, door width and budget and counts everything again; Order lists what to buy, counted off the plan. Pan, pinch and zoom, drag files in, models, stop, ⌘K search, CSV export and undo for every change. The answer becomes a sheet below 1180px and the sidebar a drawer below 1024px. Keyline icons.", "floor-plan-style"),
      pro("AI Agent Chat", "dashboard-pages-18", "An AI agent chat in its app shell: a workspace sidebar with tools, pinned and chat history, a thread where the agent's work log streams live (the sources it searched, each step as it runs, a timer) and settles into Worked for 3m38s, answers that stream word by word, a question with choice cards, a composer with agents and search, and a theme accent, playback speed and settle behaviour you set as props. Keyline icons.", "agent-chat-style"),
      pro("Content Studio", "dashboard-pages-19", "Turn a recording into content, in its app shell: a studio sidebar with shows that fold under a caret and search, a chat whose work log folds open step by step (thoughts, memory, the sources it searched) and streams its answer live, the draft it wrote, and cards that send it to your queue, newsletter or clips. Beside it the recording: a summary, the poster, a transcript you filter by speaker and edit in place, clips, and a docked player whose clock lights the line being spoken. Attachments, models, accent and every list are props; the transcript becomes a sheet below 1280px and the sidebar a drawer below 1024px. Keyline icons.", "content-studio-style"),
    ],
  },
  {
    id: "settings",
    title: "Settings",
    blurb: "Settings pages that drop into any app.",
    kind: "screen",
    wide: true,
    entries: [
      free("Appearance Settings", "settings-1", "Appearance settings page with no app shell: company logo upload, brand colour swatches with a custom hex that tints the page live, theme and table-density picture cards, a sidebar switch and select, and Save and Cancel."),
    ],
  },
  {
    id: "profile-pages",
    title: "Profiles",
    blurb: "Profile pages for people, creators and teams.",
    kind: "screen",
    wide: true,
    entries: [
      pro("Team Member Profile", "profile-pages-2", "Profile with a banner and verified avatar, a ringing video call and a message drawer that replies, an expanding about with contact details, and sortable role cards that open each role's story."),
      free("CRM Company Page", "dashboard-pages-17", "A company record in a CRM, in its app shell: a workspace sidebar, a top bar with a star, the company with its relationship strength and last email, underline tabs with live counts over a timeline grouped by when, and record details beside it. Upcoming folds behind Show more, every group folds, Filters narrows by type, each meeting opens its guest list with RSVPs. Details become a sheet below 1280px, the sidebar a drawer below 1024px. Keyline icons.", "company-record-style"),
      free("CRM Contact Page", "profile-pages-3", "A contact record with no app shell: breadcrumb and Create, the person with email, call, meeting, task, list and edit actions, contact and about panels you reorder by drag or arrow keys, a live local clock, segmented tabs over activity, tasks with a status menu, calls, deals with a stage meter and email, and the company with industries, keywords and links. Create-task, log and edit forms, toasts with Undo. One screen tall at 1280px, each column scrolling on its own. Keyline icons.", "contact-record-style"),
      free("Designer Profile", "profile-pages-1", "Designer profile with cover and verified avatar, follow, hire request and message thread, an about card that expands, save-to-list, skills that filter a case-study carousel, and a detail view per project."),
    ],
  },
  {
    id: "login-pages",
    title: "Logins",
    blurb: "Sign-in, sign-up and authentication pages.",
    kind: "screen",
    entries: [
      free("Split Login Page", "login-pages-1", "Split-screen login with an email/password form, social sign-in buttons, and an animated orbit of app logos."),
      free("Painted Login Page", "login-pages-3", "Editorial login on a paper card over a generated pointillist painting that paints itself in, with a serif headline and a submit that appears when the form is ready."),
      free("Sign Up Flow", "login-pages-2", "Three-step sign-up beside a violet art panel that tracks progress: account with validation, workspace with a live URL, then profile."),
    ],
  },
  {
    id: "sidebars",
    title: "Sidebars",
    blurb: "App sidebars with navigation and workspace switchers.",
    kind: "screen",
    entries: [
      pro("App Sidebar", "sidebars-1", "Icon rail and panel in five layouts: rail with panel, panel alone, rail with icons, rail alone and icons alone, with a command menu, collapsible sections and projects."),
      pro("Sidebar Collection", "sidebars-2", "Five product sidebars from one kit: workspace, enterprise, chat, HR and assistant. Folding trees and sections, section search, inline create, chat filters, command search, trial and upgrade cards."),
      pro("Desktop App Sidebar", "sidebars-5", "A desktop app's sidebar in three states: a raised workspace switcher whose frosted menu you reorder by drag or Alt+arrows and switch with ⌘1–⌘9, pages, folding pipelines and roles that scroll under soft edges, unread rows with a dot until opened, an empty state for the first role and a + on the header after it (or press N) that names it in place, a create-workspace dialog and a pinned foot. Every list a prop, Keyline icons."),
      pro("Store Admin Sidebar", "sidebars-6", "A store admin's sidebar with a built-in assistant, shown five ways: a store switcher, a Store and Ask AI switch (suggested questions, recent chats, a composer), a search that grows out of its button (press /), pages whose sub-pages branch off on curved lines, a selection that glides between rows, pinned views you name in place, sales channels tagged Live or Idle, apps, a daily-goal ring, and you on a card with notifications and settings. Panel, inset or floating, an icon rail on [, five selection styles, line or filled icons, any accent, two densities, three badge styles, page order and placement, and each section are props, and a preferences page sets them live. Keyline icons."),
      free("Resource Sidebar", "sidebars-3", "Icon rail beside a resource panel: pages with a More flyout, a scrolling list of emoji collections and a pinned import action. Four layouts, every list a prop, Keyline icons."),
      free("Workspace Sidebar", "sidebars-4", "Workspace sidebar with a switcher, a search that filters every item (press / to focus), folding navigation, a tree of spaces with inline create, and an upgrade card. Every list a prop, Keyline icons."),
    ],
  },
  {
    id: "charts",
    title: "Charts",
    blurb: "Area, bar and line chart cards.",
    kind: "chart",
    entries: [
      free("Sales Trend", "sales-trend", "User-growth pixel chart with a weekly, monthly or yearly toggle and a hover readout."),
      free("Revenue Lines", "revenue-chart", "Dual-line revenue chart with keyboard-navigable points and a hover readout."),
      free("Trends Chart", "trends-chart", "Three-series marketing trends chart with keyboard navigation."),
      free("Balance Chart", "balance-chart", "Stacked monthly balance bars with a breakdown on hover and a table view."),
      free("Activity Heatmap", "activity-heatmap", "Hour-by-day heatmap with a forecast in grey, day to year views, keyboard navigation and a spreadsheet view."),
      free("Contribution Chart", "contribution-chart", "A year of daily activity as a calendar heatmap or an isometric 3D city of bars, with streak and busiest-day stats, linked hover and keyboard navigation."),
      free("Link Graph", "link-graph", "Network of who mentions, links to and is cited by a site: hubs, clusters and an outer ring of mentions, with search, filters and a 3D view you can orbit."),
      free("Rounded Pie", "pie-chart", "Part-to-whole pie with rounded slices and even gaps, shaded by share, with a linked legend that lifts each slice."),
    ],
  },
  {
    id: "elements",
    title: "Elements",
    blurb: "Dashboard sections, cards and empty states.",
    kind: "screen",
    entries: [
      free("AI Workforce Section", "elements-1", "AI workforce showcase with an agent card strip, centered headline, and add-agent call to action."),
      free("AI Workforce Command", "elements-2", "AI workforce section with a command palette of agents and actions."),
    ],
  },
];

export const ALL_ENTRIES = COMPONENT_SECTIONS.flatMap((section) => section.entries);

export const sectionOf = (href: string) => COMPONENT_SECTIONS.find((section) => section.entries.some((e) => e.href === href));

const slugOf = (href: string) => href.replace("/components/", "");

/** Each catalogue entry is its own registry item; its UI SDK parts come along as dependencies. */
export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";
export const PACKAGE_MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"];
/** How each package manager runs a one-off CLI, and adds packages. */
export const RUNNER: Record<PackageManager, string> = { pnpm: "pnpm dlx", npm: "npx", yarn: "yarn", bun: "bunx --bun" };
export const ADD: Record<PackageManager, string> = { pnpm: "pnpm add", npm: "npm install", yarn: "yarn add", bun: "bun add" };

/**
 * Two editions of every item, from the same source. "sdk" is built on Vercel's UI SDK, so AI agents can
 * operate it; "base" swaps those parts for Base UI adapters (components/panelo/base) and installs as
 * `<item>-base`. Pages built on UI SDK's agent bridge or primitive engine have no Base UI edition:
 * scripts/build-registry.mts fails if this list and what it finds disagree.
 */
export type Edition = "sdk" | "base";
export const EDITIONS: { value: Edition; label: string }[] = [
  { value: "base", label: "Base UI" },
  { value: "sdk", label: "UI SDK" },
];
export const SDK_ONLY = ["dashboard-pages-10", "dashboard-pages-11"];
export const hasBase = (href: string) => !SDK_ONLY.includes(slugOf(href));
/** The registry item name for an entry in an edition (falls back to UI SDK where there's no Base UI edition). */
export const itemName = (href: string, edition: Edition = "sdk") => (edition === "base" && hasBase(href) ? `${slugOf(href)}-base` : slugOf(href));

export function installCommand(href: string, pm: PackageManager = "npm", edition: Edition = "sdk"): string {
  // @panelo is in the shadcn CLI's built-in registry index (shadcn-ui/ui#12850), so free items need no
  // components.json setup. Pro items come from the keyed registry (@panelo-pro), set up on the account page.
  const pro = ALL_ENTRIES.find((e) => e.href === href)?.tier === "pro";
  return `${RUNNER[pm]} shadcn@latest add ${pro ? "@panelo-pro" : "@panelo"}/${itemName(href, edition)}`;
}
