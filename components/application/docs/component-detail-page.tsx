"use client";

import { ComponentDetail } from "@/components/application/docs/component-detail";
import { ALL_ENTRIES } from "@/components/application/docs/components-index";

/** A catalogue item's page; the library frame around it comes from app/(docs)/layout.tsx. */
export function ComponentDetailPage({ href }: { href: string }) {
  const entry = ALL_ENTRIES.find((e) => e.href === href)!;
  return <ComponentDetail entry={entry} />;
}
