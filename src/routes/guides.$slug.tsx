import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { DownloadBand } from "@/components/nirata/DownloadBand";
import { PageHero } from "@/components/nirata/primitives";
import { AppWindow } from "@/components/site/AppImage";
import { GUIDES, guideBySlug, type Block } from "@/lib/guides";
import { guideLd, nirataCrumbs, pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    if (!guideBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const g = guideBySlug(params.slug);
    if (!g) return { meta: [{ name: "robots", content: "noindex" }] };
    return pageMeta(g.title, g.description, {
      brand: "nirata",
      bare: true,
      data: [guideLd(g), nirataCrumbs(["Guides", "/guides"], [g.h1, `/guides/${g.slug}`])],
    });
  },
  component: GuidePage,
});

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function Piece({ block }: { block: Block }) {
  if ("p" in block) return <p>{block.p}</p>;
  if ("steps" in block)
    return (
      <ol className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-ocean">
        {block.steps.map((s) => (
          <li key={s} className="break-words pl-2">
            {s}
          </li>
        ))}
      </ol>
    );
  if ("list" in block)
    return (
      <ul className="space-y-3">
        {block.list.map((s) => (
          <li key={s} className="border-l-2 border-mint pl-4">
            {s}
          </li>
        ))}
      </ul>
    );
  if ("code" in block)
    return (
      <pre className="overflow-x-auto rounded-lg bg-navy px-5 py-4 font-mono text-base text-white">
        {block.code}
      </pre>
    );
  if ("image" in block)
    return <AppWindow name={block.image} alt={block.alt} sizes="(min-width: 768px) 42rem, 100vw" />;
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table">
      <table className="w-full min-w-[34rem] border-collapse text-left text-base">
        <thead>
          <tr className="border-b-2 border-navy/40">
            {block.table.head.map((h, i) => (
              <th key={i} scope="col" className="py-3 pr-5 font-semibold text-navy">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map((r) => (
            <tr key={r[0]} className="border-b border-navy/20 align-top">
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-3 pr-5 font-semibold text-navy">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="py-3 pr-5">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GuidePage() {
  const { slug } = Route.useParams();
  const g = guideBySlug(slug);
  if (!g) return null;
  const others = GUIDES.filter((o) => o.slug !== slug);
  return (
    <>
      <article>
        <PageHero title={g.h1} lead={g.lead} />
        <div className="container-q pb-24 md:pb-32 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
          <nav aria-label="On this page" className="hidden lg:block">
            <ul className="sticky top-24 space-y-2.5">
              {g.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted-foreground hover:text-navy">
                    {s.t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-2xl space-y-16 text-lg leading-relaxed text-muted-foreground">
            {g.sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 space-y-5">
                <h2 className="text-3xl font-semibold leading-tight text-navy md:text-4xl">
                  {s.t}
                </h2>
                {s.body.map((b, i) => (
                  <Piece key={i} block={b} />
                ))}
              </section>
            ))}
            <footer className="border-t border-navy/20 pt-6 text-base">
              <p>
                Written by Quietora Labs, the makers of Nirata. Facts checked on{" "}
                <time dateTime={g.checked}>{day(g.checked)}</time>, from these pages:
              </p>
              <ul className="mt-3 space-y-1.5">
                {g.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener"
                      className="text-ocean underline underline-offset-4"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        </div>
      </article>
      <section className="container-q pb-24">
        <h2 className="text-3xl font-semibold text-navy md:text-4xl">More guides</h2>
        <ul className="mt-8">
          {others.map((o) => (
            <li key={o.slug} className="border-t border-navy/20 last:border-b">
              <Link
                to="/guides/$slug"
                params={{ slug: o.slug }}
                className="block py-5 text-xl font-medium text-navy underline-offset-8 hover:underline"
              >
                {o.h1}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <DownloadBand />
    </>
  );
}
