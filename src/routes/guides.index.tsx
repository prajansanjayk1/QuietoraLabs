import { createFileRoute, Link } from "@tanstack/react-router";
import { DownloadBand } from "@/components/nirata/DownloadBand";
import { PageHero } from "@/components/nirata/primitives";
import { GUIDES } from "@/lib/guides";
import { nirataCrumbs, pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/guides/")({
  head: () =>
    pageMeta(
      "Guides to blocking sites and apps on Windows",
      "Plain steps for blocking websites, apps and YouTube Shorts on a Windows laptop, and for setting limits on a child's laptop. Free ways first.",
      { brand: "nirata", data: [nirataCrumbs(["Guides", "/guides"])] },
    ),
  component: Guides,
});

function Guides() {
  return (
    <>
      <PageHero
        title="Guides"
        lead="How to block what pulls you away on a Windows laptop. Free ways come first, and each guide says where they fall short."
      />
      <ul className="container-q border-t-0 pb-24 md:pb-32">
        {GUIDES.map((g) => (
          <li key={g.slug} className="border-t border-navy/20 last:border-b">
            <Link
              to="/guides/$slug"
              params={{ slug: g.slug }}
              className="group grid gap-3 py-9 lg:grid-cols-[7fr_5fr] lg:gap-16"
            >
              <h2 className="text-2xl font-semibold leading-tight text-navy underline-offset-8 group-hover:underline md:text-4xl">
                {g.h1}
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{g.description}</p>
            </Link>
          </li>
        ))}
      </ul>
      <DownloadBand />
    </>
  );
}
