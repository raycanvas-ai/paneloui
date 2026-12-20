"use client";

import { usePathname } from "next/navigation";

import { PageSkeleton } from "@/components/application/docs/skeletons";

/** Next's own loading state for a page it has no prefetch for: the same shape the shell shows on a click. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="animate-page-pending">
      <PageSkeleton path={usePathname()} />
    </div>
  );
}
