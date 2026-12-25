import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ProductList } from "@/components/site/ProductList";
import { PageHero } from "@/components/site/primitives";
import { PORTFOLIO, type Category } from "@/lib/portfolio";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  head: () =>
    pageMeta(
      "Projects",
      "Everything Quietora Labs is working on, by field, with where each one stands.",
    ),
  component: Projects,
});

const FILTERS: ("All" | Category)[] = ["All", "Productivity", "Education", "Healthcare tech"];

function Projects() {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const items = PORTFOLIO.filter((p) => f === "All" || p.category === f);
  return (
    <>
      <PageHero
        title="Projects"
        lead="Everything on our desk, from the app that runs to the idea that might not."
      />
      <section className="container-q pb-28">
        <div role="group" aria-label="Filter by field" className="mb-8 flex flex-wrap gap-x-7">
          {FILTERS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={f === c}
              onClick={() => setF(c)}
              className={cn(
                "cursor-pointer border-b-2 py-2 text-lg transition-colors",
                f === c
                  ? "border-navy text-navy"
                  : "border-transparent text-muted-foreground hover:text-navy",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {items.length} projects shown
        </p>
        <ProductList items={items} />
      </section>
    </>
  );
}
