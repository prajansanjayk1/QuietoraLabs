import { createFileRoute } from "@tanstack/react-router";
import { NirataHome, nirataMeta } from "@/components/nirata/NirataHome";
import { pageMeta } from "@/lib/seo";

/** The Nirata opening, for visitors who click through from the company site. */
export const Route = createFileRoute("/nirata")({
  head: () => pageMeta(...nirataMeta),
  component: NirataHome,
});
