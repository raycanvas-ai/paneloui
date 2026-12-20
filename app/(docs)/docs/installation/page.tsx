import type { Metadata } from "next";

import { InstallationGuide } from "@/components/application/docs/guides";
import { pageMeta } from "@/components/application/site/seo";

export const metadata: Metadata = pageMeta("/docs/installation", "Installation", "Install Panelo blocks into any React and Tailwind CSS project with the shadcn CLI: free blocks with one command, Pro blocks with your licence key.");

export default function InstallationPage() {
  return <InstallationGuide />;
}
