"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { RiArrowRightSFill } from "@remixicon/react";

import { CodeBlock, HeaderTabs, ManagerTabs, useEdition, usePackageManager } from "@/components/application/docs/code";
import { ALL_ENTRIES, itemName, RUNNER, SDK_ONLY } from "@/components/application/docs/components-index";
import { EditionPicker, PRO_REGISTRY, Step } from "@/components/application/docs/install";
import { SITE } from "@/components/application/site/templates";
import { track } from "@/lib/analytics";

/* The Getting started pages: how Panelo gets into a project, by hand or through an agent. */

const link = "rounded-sm text-site-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
const code = (text: string) => <code className="font-mono text-site-ink">{text}</code>;
const file = (p: string) => <span className="block truncate font-mono text-[12.5px] text-site-muted">{p}</span>;

// A free full page and a Pro one, so both commands install something real.
const FREE_EXAMPLE = "dashboard-pages-13";
const PRO_EXAMPLE = "dashboard-pages-3";

function Guide({ title, lead, children }: { title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <article className="mx-auto flex w-full max-w-[894px] flex-col pt-5 pb-10 sm:pt-7">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-site-body text-site-muted">
          <li className="flex items-center gap-1.5">
            Getting started
            <RiArrowRightSFill className="size-3.5 text-site-faint" aria-hidden />
          </li>
          <li aria-current="page" className="text-site-ink">
            {title}
          </li>
        </ol>
      </nav>
      <h1 className="mt-3 text-site-title text-site-ink">{title}</h1>
      <p className="mt-2 max-w-[760px] text-site-body text-pretty text-site-muted">{lead}</p>
      {children}
    </article>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-site-heading text-site-ink">
        {title}
      </h2>
      <ol className="mt-5 flex flex-col [counter-reset:step]">{children}</ol>
    </section>
  );
}

/** A shell command with package-manager tabs; `args` follows the runner (npx, pnpm dlx, …). */
function Command({ args, surface }: { args: string; surface: string }) {
  const [pm, setPm] = usePackageManager();
  const command = `${RUNNER[pm]} ${args}`;
  return <CodeBlock code={command} lang="bash" prompt fold={0} header={<ManagerTabs value={pm} onChange={setPm} />} onCopy={() => track("install_command_copied", { command, pm, surface })} />;
}

const SDK_ONLY_NAMES = SDK_ONLY.map((slug) => ALL_ENTRIES.find((e) => e.href === `/components/${slug}`)?.name ?? slug).join(" and ");

export function InstallationGuide() {
  // The edition picked here (or on any block page) sets every command below.
  const [edition] = useEdition();
  const free = itemName(`/components/${FREE_EXAMPLE}`, edition);
  const pro = itemName(`/components/${PRO_EXAMPLE}`, edition);
  return (
    <Guide
      title="Installation"
      lead={
        <>
          Panelo installs with the shadcn CLI. Each block lands as source in {code("components/panelo-ui")}, next to {code("components/ui")}, and it&rsquo;s yours to edit. Works in any React project with Tailwind CSS v4.
        </>
      }
    >
      <section aria-labelledby="edition" className="mt-12">
        <h2 id="edition" className="text-site-heading text-site-ink">
          Pick an edition
        </h2>
        <p className="mt-3 max-w-[760px] text-site-body text-pretty text-site-muted">
          Every block comes in two editions, same look and same files. Base UI items end in {code("-base")}; UI SDK items have no suffix. {SDK_ONLY_NAMES} run on UI SDK&rsquo;s agent engine, so they come in UI SDK only.
        </p>
        <EditionPicker />
      </section>

      <Section id="setup" title="Set up your project">
        <Step title="Create components.json" last>
          <p>Skip this if your project already uses shadcn/ui.</p>
          <Command args="shadcn@latest init" surface="docs_installation_init" />
        </Step>
      </Section>

      <Section id="free" title="Free blocks">
        <Step title="Add a block" last>
          <p>
            {code("@panelo")} is in the shadcn CLI&rsquo;s registry index, so there&rsquo;s nothing to configure. Each block&rsquo;s page has its own command.
          </p>
          <Command args={`shadcn@latest add @panelo/${free}`} surface="docs_installation_free" />
        </Step>
      </Section>

      <Section id="pro" title="Pro blocks">
        <Step title="Add your licence key">
          <p>
            Your{" "}
            <Link href="/account" className={link}>
              account page
            </Link>{" "}
            has the key. Put it in {code(".env.local")}:
          </p>
          <CodeBlock code="PANELO_LICENSE_KEY=your-key" lang="bash" header={file(".env.local")} fold={0} />
        </Step>
        <Step title="Add the Pro registry to components.json">
          <CodeBlock code={PRO_REGISTRY} lang="css" header={file("components.json")} fold={0} />
        </Step>
        <Step title="Add a block" last>
          <Command args={`shadcn@latest add @panelo-pro/${pro}`} surface="docs_installation_pro" />
          <p>
            Next, let your agent find and install blocks for you with the{" "}
            <Link href="/docs/mcp" className={link}>
              MCP server
            </Link>
            .
          </p>
        </Step>
      </Section>
    </Guide>
  );
}

type Client = "claude" | "cursor" | "vscode" | "codex" | "opencode";
const CLIENTS: { value: Client; label: string }[] = [
  { value: "claude", label: "Claude Code" },
  { value: "cursor", label: "Cursor" },
  { value: "vscode", label: "VS Code" },
  { value: "codex", label: "Codex" },
  { value: "opencode", label: "OpenCode" },
];

const FREE_REGISTRY = `"registries": {\n  "@panelo": "${SITE}/r/{name}.json"\n}`;

const PROMPTS = [
  "Which Panelo login pages are free?",
  `Add @panelo/${FREE_EXAMPLE} to this project`,
  "Find a Panelo login page and install its Base UI edition",
  "Build a settings page from Panelo blocks",
];

export function McpGuide() {
  const [client, setClient] = useState<Client>("claude");
  const command = `npx shadcn@latest mcp init --client ${client}`;
  return (
    <Guide
      title="MCP Server"
      lead="Let your agent browse, search and install Panelo blocks for you. Panelo works with the shadcn MCP server, so Claude Code, Cursor, VS Code, Codex and OpenCode can see every block, free and Pro, and add it to your project when you ask."
    >
      <Section id="setup" title="Set up">
        <Step title="Add the MCP server to your agent">
          <CodeBlock
            code={command}
            lang="bash"
            prompt
            fold={0}
            header={<HeaderTabs label="Agent" options={CLIENTS} value={client} onChange={setClient} />}
            onCopy={() => track("install_command_copied", { command, client, surface: "docs_mcp" })}
          />
          <p>Run it in your project. It writes your agent&rsquo;s MCP config; restart the agent after the next step to load it.</p>
        </Step>
        <Step title="Add Panelo to components.json">
          <p>The MCP server only sees the registries listed here, even though the CLI finds {code("@panelo")} without it.</p>
          <CodeBlock code={FREE_REGISTRY} lang="css" header={file("components.json")} fold={0} />
        </Step>
        <Step title="For Pro blocks, add your licence key and the Pro registry" last>
          <p>
            Set up {code("@panelo-pro")} as in{" "}
            <Link href="/docs/installation#pro" className={link}>
              Installation
            </Link>
            , next to {code("@panelo")}. The server reads the key from {code(".env.local")}.
          </p>
        </Step>
      </Section>

      <section aria-labelledby="prompts" className="mt-12">
        <h2 id="prompts" className="text-site-heading text-site-ink">
          Ask your agent
        </h2>
        <ul className="mt-5 flex flex-col gap-2">
          {PROMPTS.map((prompt) => (
            <li key={prompt} className="rounded-xl bg-site-surface px-4 py-3 text-site-body text-site-ink ring-1 ring-site-hairline">
              {prompt}
            </li>
          ))}
        </ul>
      </section>
    </Guide>
  );
}
