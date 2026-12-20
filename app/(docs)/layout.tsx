import type { ReactNode } from "react";

import { DocsShell } from "@/components/application/docs/docs-shell";

/**
 * One library frame for /components, every component page and /docs. It lives in this layout, not in each page, so
 * moving between pages swaps only the content: the sidebar keeps its scroll, open groups and search.
 */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
