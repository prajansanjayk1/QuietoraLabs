import { createFileRoute, Link } from "@tanstack/react-router";
import { Rows } from "@/components/nirata/sections";
import { PageHero } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/projects/medique")({
  head: () =>
    pageMeta(
      "Medique, an early idea in health",
      "Medique is a concept at Quietora Labs. It isn't a product, has no users and makes no medical claims.",
    ),
  component: Medique,
});

function Medique() {
  return (
    <>
      <PageHero
        title="Medique is still a question."
        lead="Could calmer software help people deal with their own health? We're thinking about it slowly, and we may decide not to build anything."
      >
        <Button asChild size="lg">
          <Link to="/contact" search={{ type: "Collaboration" }}>
            Think about it with us
          </Link>
        </Button>
      </PageHero>
      <section className="container-q pb-24">
        <p className="max-w-3xl border-y border-navy/20 py-7 text-lg leading-relaxed text-charcoal">
          Medique is a concept. It is not a medical device, a clinical tool or a product you can
          use. It has no users, no clinical testing and no approvals, and nothing here is medical
          advice.
        </p>
      </section>
      <section className="border-t border-navy/15 bg-mist">
        <div className="container-q py-24 md:py-32">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
            What we have to answer first
          </h2>
          <div className="mt-14">
            <Rows
              items={[
                {
                  t: "Which problem?",
                  d: "Something that matters to patients, and that a small company can take on without doing harm.",
                },
                {
                  t: "With whom?",
                  d: "Doctors, researchers and patients would have to be part of it from the first day.",
                },
                {
                  t: "Under which rules?",
                  d: "The privacy, safety and medical laws that apply in India, and anywhere else it might be used.",
                },
                {
                  t: "What should it never do?",
                  d: "We want that list before we want a feature list.",
                },
              ]}
            />
          </div>
        </div>
      </section>
      <section className="container-q py-24 md:py-32">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-5xl">
          If you work in health, research or accessibility, we&apos;d like to hear from you.
        </h2>
        <Link
          to="/contact"
          search={{ type: "Collaboration" }}
          className="mt-8 inline-block text-lg font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          Write to us
        </Link>
      </section>
    </>
  );
}
