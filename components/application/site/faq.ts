// The questions the home page answers. Also published as FAQPage structured data (site/seo.tsx) and in
// /llms.txt, so the page, search engines and AI assistants all quote the same answers.

export const FAQ: { q: string; a: string }[] = [
  {
    q: "Who builds Panelo UI?",
    a: "Raycanvas builds Panelo UI, backed by Shadcn Labs. The same team created Ruixen UI and snapcn.",
  },
  {
    q: "Base UI or UI SDK: which edition do I install?",
    a: "Your choice, per install: every component and page comes in both, from the same source and with the same look. The Base UI edition (add -base to the item, like @panelo/stats-3-base) builds on Base UI, like shadcn's Base UI components, so your project needs no UI SDK. The UI SDK edition builds on Vercel's UI SDK, so AI agents can read and operate every control. Two Pro pages built on UI SDK's agent engine, the workflow canvas and the AI automation assistant, come in UI SDK only.",
  },
  {
    q: "What makes Panelo agent-ready?",
    a: "In the UI SDK edition, every control is a part from Vercel's UI SDK. An agent reads the page as a list of named controls and acts through the same component API your clicks use, so it never guesses at pixels. Destructive actions are marked, and the agent has to ask you first.",
  },
  {
    q: "Do I need an AI API key?",
    a: "Not for the components: they are plain React and work without any model. Only the in-app assistant (agent-kit) calls a model: an open model on Groq, with a free key from console.groq.com set as GROQ_API_KEY on your server.",
  },
  {
    q: "How do I install a component?",
    a: "Copy the command on its page, for example npx shadcn@latest add @panelo/stats-3, in npm, pnpm, yarn or bun. @panelo is built into the shadcn CLI, so there is nothing to configure. Or install by hand: the Manual tab lists the packages, the tokens and every file. Pro items install from @panelo-pro with your licence key; your account page has the exact lines. Either way the source lands in your project.",
  },
  {
    q: "Does it work in my shadcn/ui project?",
    a: "Yes, whether it runs on Base UI or Radix. Panelo installs its own parts into components/panelo-ui, next to your components/ui, and its theme only adds tokens, so nothing collides. On a Base UI project, the Base UI edition reuses the @base-ui/react you already have.",
  },
  {
    q: "Do I own the code?",
    a: "Yes. It is copied into your repository as source. Change anything.",
  },
  {
    q: "Is Pro a one-time payment?",
    a: "Yes. Pay once, no subscription, and keep the code forever. 1 Year of Updates stops sending new Pro releases after a year; everything you installed stays yours.",
  },
  {
    q: "When do the templates arrive?",
    a: "Panelo CRM, the free one, is out now on GitHub, with Base UI and UI SDK editions and its Figma file. The two Pro templates arrive soon. Every Pro plan includes the Pro ones, plans bought before launch too. 30+ more are in the works, with no dates yet: each ships when it's ready.",
  },
  {
    q: "What is a style skill?",
    a: "A Pro extra for pages like the Issue Tracker. One command installs a skill that teaches Claude Code, Codex or Cursor to build the rest of your app in that page's style, from its own parts, so one page you like becomes a whole look. Pro only: it installs with your licence key.",
  },
  {
    q: "Can I get a refund?",
    a: "No. All sales are final: Pro is source code, yours the moment you pay. Try the free components, previews and live agent demo first. See the refund policy.",
  },
  {
    q: "Does it support dark mode?",
    a: "Every component, block and template ships light and dark, driven by the same tokens.",
  },
];
