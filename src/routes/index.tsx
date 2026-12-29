import { createFileRoute } from "@tanstack/react-router";
import { NirataHome, nirataMeta } from "@/components/nirata/NirataHome";
import { CompanyHome, companyMeta } from "@/components/site/CompanyHome";
import { currentSite } from "@/lib/site-host";
import { pageMeta, nirataAppLd } from "@/lib/seo";

/** quietoralabs.in opens the company page. nirata.quietoralabs.in opens Nirata. */
export const Route = createFileRoute("/")({
  loader: () => ({ site: currentSite() }),
  head: ({ loaderData }) => {
    if (loaderData?.site === "nirata") {
      return pageMeta(...nirataMeta, { brand: "nirata", data: [nirataAppLd] });
    }
    return pageMeta(...companyMeta);
  },
  component: Index,
});

function Index() {
  const { site } = Route.useLoaderData();
  return site === "nirata" ? <NirataHome /> : <CompanyHome />;
}
