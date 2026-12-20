import type { Metadata } from "next";

import { McpGuide } from "@/components/application/docs/guides";
import { pageMeta } from "@/components/application/site/seo";

export const metadata: Metadata = pageMeta("/docs/mcp", "MCP Server", "Let Claude Code, Cursor, VS Code, Codex or OpenCode browse, search and install Panelo blocks through the shadcn MCP server.");

export default function McpPage() {
  return <McpGuide />;
}
