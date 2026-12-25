import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductList } from "@/components/site/ProductList";
import { PageHero } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { PORTFOLIO } from "@/lib/portfolio";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/")({
  head: () =>
    pageMeta(
      "Products",
      "What Quietora Labs is making: Nirata for Windows, in development; Quietora Campus, a proposal; and Medique, a concept.",
    ),
  component: Products,
});

function Products() {
  return (
    <>
      <PageHero
        title="What we're making"
        lead="One app that runs, one proposal and one early idea. None of them is on sale yet."
      >
        <Button asChild size="lg">
          <Link to="/waitlist">Join the Nirata waiting list</Link>
        </Button>
      </PageHero>
      <section className="container-q pb-28">
        <ProductList items={PORTFOLIO} />
      </section>
    </>
  );
}
