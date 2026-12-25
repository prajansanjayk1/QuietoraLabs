import { createFileRoute, Link } from "@tanstack/react-router";
import { Rows, WideScene } from "@/components/nirata/sections";
import { PageHero } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta(
      "About Quietora Labs",
      "Why we started Quietora Labs, how we decide what to build, and what comes next.",
    ),
  component: About,
});

function About() {
  return (
    <>
      <PageHero
        title="We got tired of losing whole evenings."
        lead="Quietora Labs is a young software company in India. We make things that help people stay with what they chose to do."
      />

      <WideScene
        name="world-study"
        alt="Nirata in full screen: a rainy window at night, a lamp and a focus timer"
        caption="The Rainy Study Room in Nirata."
      />

      <article className="container-q py-24 md:py-36">
        <div className="max-w-3xl space-y-7 text-xl leading-relaxed text-charcoal md:text-2xl md:leading-relaxed">
          <p>
            We kept seeing the same thing. Someone bright opens a laptop to study and closes it
            ninety minutes later with nothing done. Someone else is busy from nine to seven and
            can&apos;t say what they finished.
          </p>
          <p>
            It is easy to call that a lack of discipline. But most of the software on that laptop
            earns more the longer you stay, and it is very good at its job.
          </p>
          <p>
            So we&apos;re making the other kind. We&apos;ll know it works if you open our app, do
            what you came to do, and forget we exist.
          </p>
          <p>
            We are early. We have no customers to show you and nothing on sale. We have an app that
            runs, a clear idea of who it&apos;s for, and a waiting list for people who want to try
            it.
          </p>
          <p className="text-navy">The Quietora Labs team</p>
        </div>
      </article>

      <section className="border-t border-navy/15 bg-mist">
        <div className="container-q py-24 md:py-32">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
            How we decide
          </h2>
          <div className="mt-14">
            <Rows
              items={[
                {
                  t: "Can we explain it in one sentence?",
                  d: "If a feature needs a tour, it isn't finished. We cut settings before we add them.",
                },
                {
                  t: "Would we want it on our own laptop?",
                  d: "We take only the data a feature needs, and keep it on your computer when we can. We don't sell it or show ads against it.",
                },
                {
                  t: "Does it work on a bad day?",
                  d: "Slow internet, a shared laptop, exams in a week. That is when people need it, so that is what we build for.",
                },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="container-q py-24 md:py-32">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
          What comes next
        </h2>
        <div className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>
            First, Nirata on ordinary laptops, with people from the waiting list telling us what
            breaks. Then a version anyone can buy. After that we&apos;d like to try Campus with one
            institution that cares about doing it properly.
          </p>
          <p>We don&apos;t give dates we can&apos;t keep, so there are none here.</p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <Button asChild size="lg">
            <Link to="/waitlist">Join the waiting list</Link>
          </Button>
          <Link
            to="/careers"
            className="font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            Work with us
          </Link>
        </div>
      </section>
    </>
  );
}
