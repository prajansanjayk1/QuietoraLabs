import { createFileRoute } from "@tanstack/react-router";
import { NirataHome, nirataMeta } from "@/components/nirata/NirataHome";
import { pageMeta, nirataAppLd } from "@/lib/seo";

/** The Nirata opening, for visitors who click through from the company site. */
export const Route = createFileRoute("/nirata")({
  head: () => pageMeta(...nirataMeta, { brand: "nirata", data: [nirataAppLd] }),
  component: NirataHome,
});
