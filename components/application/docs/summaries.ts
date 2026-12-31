import { hasBase, type Entry } from "@/components/application/docs/components-index";

/**
 * One sentence per catalogue item that answers "what is this?" in the words people search with: the kind of page
 * and its main parts, under ~120 characters. It leads each component page and is its meta description and its
 * schema.org description, so search results and AI answers quote it whole. The full feature list (the entry's
 * `description`, also the registry's) sits under Show more on the page.
 */
const SUMMARIES: Record<string, string> = {
  // Analytics
  "dashboard-pages-3": "A React sales overview dashboard with revenue, orders and new-customer KPI cards and an interactive sales-trend chart.",
  "dashboard-pages-12": "A React marketing analytics dashboard with KPIs against the previous period, channel performance, pipeline and AI-scored leads.",
  "dashboard-pages-20": "A React bookkeeping dashboard for small businesses: cash flow, transactions, month-end close and an AI assistant.",
  "dashboard-pages-21": "A React stock record page: watchlist sidebar, details column, highlights, price chart, activity feed with notes, financials and holders.",
  "stats-1": "A React social media analytics page with KPIs per channel, a revenue chart, audience demographics and post insights.",
  "stats-2": "A React social analytics dashboard with a goal gauge, a year of engagement, an activity heatmap and a world map of followers.",
  "stats-3": "A React crypto portfolio dashboard with a live balance, a portfolio chart, a sortable markets table and a gainers watchlist.",
  // Tables
  "dashboard-pages-25": "A React spreadsheet with git-style version history: a commit graph, branches, merge previews and live formulas, in a full app shell.",
  "dashboard-pages-24": "A React knowledge base page for AI agents: sources grouped by kind with live sync status, a retrieval test, and a source panel, in a full app shell.",
  "dashboard-pages-23": "A React AI agents table: agents with sub-agents in a tree, incident flags with hover cards, run and credit columns, in a full app shell.",
  "dashboard-pages-4": "A React CRM dashboard with a navigation sidebar and a dense data table you can select, filter and sort.",
  "tables-2": "A React data table for any record type, with saved views, column filters, sorting, drag to reorder and CSV export.",
  "tables-1": "A React task table with grouped overview, list and table views, plus search, filters and sorting.",
  "tables-3": "A React audit log page with activity filters, search, a history tab per record and CSV export, in a full app shell.",
  "tables-4": "A React CRM pipeline page: a strip of deals sized by value and filled by win chance, over a table with filters, groups and a deal panel.",
  // Workflows
  "dashboard-pages-26": "A React workflow automation builder: a step canvas, live test runs, logs, a prompt editor and versions, in a full app shell.",
  "dashboard-pages-2": "A React AI workflow builder: describe an automation in chat, then review it as a node graph with sample output.",
  "dashboard-pages-10": "A React node-based workflow editor with a node library, a pan-and-zoom canvas, live edges and a settings panel.",
  "dashboard-pages-11": "A React AI automation dashboard with workflow stats, an active-workflows table, templates and an Ask AI panel.",
  "dashboard-pages-22": "A React AI sales agent builder: a live pipeline-risk run with a work log and results beside a canvas of the agent's triggers, memory and tools.",
  // Projects
  "dashboard-pages-27": "A React project portfolio dashboard: late projects, a forecast timeline, a queue you reorder and what-if plans, in a full app shell.",
  "dashboard-pages-29": "A React hiring pipeline: every candidate on one line from No to Yes, a drag and drop board you can act on, blind interview scores, a compare view, an interview agenda and an activity timeline.",
  "dashboard-pages-30": "A React activity log: a timeline with playable waveforms, comments pinned to the second, voice notes, approvals with undo, threads and a history panel for anything you press.",
  "dashboard-pages-31": "A React film production pipeline: a drag and drop board of stills, a drawer with stages, calls, budgets and payments, and a shoot schedule you drag to scale, in a full app shell.",
  "dashboard-pages-5": "A React project overview dashboard with a collapsible sidebar, a project header, section tabs and a two-column overview.",
  "dashboard-pages-6": "A React project page with a workspace sidebar, a project document, a properties panel and a filterable timeline.",
  "dashboard-pages-14": "A React issue tracker with issues grouped by status, editable filters, sub-issues and in-place status, priority and assignee.",
  "dashboard-pages-16": "A React personal work dashboard for the week: sprint hours, goals, your issues and team activity, in a full app shell.",
  "dashboard-pages-9": "A React task dashboard with stat cards and a drag-and-drop kanban board that also moves cards by keyboard.",
  // Calendars
  "dashboard-pages-13": "A React scheduling board for home-care visits: caregivers on a timeline with live status, drive times and clash checks.",
  "calendars-1": "A React time-tracking calendar: log, drag and resize entries in a week view, with labels, favourites and search.",
  "calendars-2": "A React month and week calendar for issues, with multi-day events, drag to reschedule, filters and a phone agenda.",
  "calendars-3": "A React week planner calendar with day, week and month views, a to-do sidebar and click-to-add events.",
  "calendars-4": "A React appointment booking calendar for salons, studios and clinics, with staff views, a waitlist and status filters.",
  // Inbox
  "dashboard-pages-7": "A React team inbox with a searchable conversation list, threaded replies and a contact details panel.",
  // Chat
  "dashboard-pages-15": "A React team chat channel with threads, reactions, file and meeting attachments and an AI catch-up of the day.",
  "dashboard-pages-28": "A React AI floor plan assistant: a composer with file tabs over a plan you circle to ask about, with layouts, desk counts, costs and suggestions drawn in place.",
  "dashboard-pages-18": "A React AI agent chat with a live work log, streaming answers, choice cards and chat history, in a full app shell.",
  "dashboard-pages-19": "A React AI content studio that turns a recording into posts and clips, with an editable transcript and a player.",
  // Settings
  "settings-1": "A React appearance settings page with logo upload, brand colour, theme and table-density pickers, and Save and Cancel.",
  // Profiles
  "profile-pages-2": "A React team member profile with a banner, a video call, messaging, contact details and role history.",
  "dashboard-pages-17": "A React CRM company page with an activity timeline, relationship strength and record details, in a full app shell.",
  "profile-pages-3": "A React CRM contact page with quick actions, activity, tasks, calls, deals and company details.",
  "profile-pages-1": "A React designer portfolio profile with follow, hire and message actions, skills and a case-study carousel.",
  // Logins
  "login-pages-1": "A React split-screen login page with email and password, social sign-in and an animated orbit of app logos.",
  "login-pages-3": "A React login page on a paper card over a generated painting, with an editorial serif headline.",
  "login-pages-2": "A React three-step sign-up flow for account, workspace and profile, with validation and a progress panel.",
  // Sidebars
  "sidebars-1": "A React app sidebar with an icon rail and panel in five layouts, a command menu and collapsible sections.",
  "sidebars-2": "Five React product sidebars from one kit (workspace, enterprise, chat, HR and assistant) with search and folding trees.",
  "sidebars-5": "A React desktop app sidebar with a workspace switcher, keyboard shortcuts, folding sections and unread states.",
  "sidebars-6": "A customizable React store admin sidebar with an Ask AI assistant, gliding selection, an icon rail, search, pinned views, sales channels and a live preferences page.",
  "sidebars-3": "A React icon rail with a resource panel, a More flyout and a scrolling collections list, in four layouts.",
  "sidebars-4": "A React workspace sidebar with a switcher, a search that filters every item, folding navigation and an upgrade card.",
  // Charts
  "sales-trend": "A React pixel chart of user growth with a weekly, monthly or yearly toggle and a hover readout.",
  "revenue-chart": "A React dual-line revenue chart with a hover readout and keyboard-navigable points.",
  "trends-chart": "A React three-series line chart for marketing trends, with keyboard navigation.",
  "balance-chart": "A React stacked bar chart of monthly balance, with a breakdown on hover and a table view.",
  "activity-heatmap": "A React hour-by-day activity heatmap with day to year views, a forecast and a spreadsheet view.",
  "contribution-chart": "A React contribution chart: a year of daily activity as a calendar heatmap or a 3D city of bars, with streaks.",
  "link-graph": "A React network graph of backlinks and mentions, with hubs, clusters, search, filters and a 3D view.",
  "pie-chart": "A React pie chart with rounded slices, even gaps and a legend linked to each slice.",
  // Elements
  "elements-1": "A React landing section for AI agents, with an agent card strip, a headline and an add-agent call to action.",
  "elements-2": "A React landing section with a command palette of AI agents and their actions.",
};

/** The item's one-sentence summary; a new item without one falls back to its description's first sentence. */
export function summaryOf(entry: Entry): string {
  return SUMMARIES[entry.href.replace("/components/", "")] ?? entry.description.split(/(?<=\.)\s/)[0];
}

/** The description as a feature list: its clauses (split at semicolons and sentences), each starting upper-case. */
export function featuresOf(entry: Entry): string[] {
  return entry.description
    .split(/;\s+|(?<=\.)\s+(?=[A-Z⌘])/)
    .map((part) => part.trim().replace(/\.$/, "").replace(/^then\s+/i, ""))
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1));
}

/** The facts every item page states under Show more, the same ones its structured data carries. */
export function factsOf(entry: Entry): { label: string; value: string }[] {
  const free = entry.tier === "free";
  return [
    { label: "Stack", value: "React 19, TypeScript and Tailwind CSS v4" },
    { label: "Install", value: `shadcn CLI, as ${free ? "@panelo" : "@panelo-pro"}/${entry.href.replace("/components/", "")}` },
    { label: "Editions", value: hasBase(entry.href) ? "Base UI and UI SDK, same look and files" : "UI SDK only (it runs on UI SDK's agent engine)" },
    { label: "Themes", value: "Light and dark" },
    { label: "Licence", value: free ? "Free, MIT" : "Panelo Pro, a one-time purchase" },
  ];
}
