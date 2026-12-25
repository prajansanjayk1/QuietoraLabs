import { createFileRoute, Link } from "@tanstack/react-router";
import { Rows } from "@/components/nirata/sections";
import { LeadForm } from "@/components/site/LeadForm";
import { PageHero } from "@/components/site/primitives";
import { PARTNER_TYPES } from "@/lib/lead-schema";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/partners")({
  head: () =>
    pageMeta(
      "Work with Quietora Labs",
      "For colleges, coaching centres, researchers and people who want to build calmer software with us.",
    ),
  component: Partners,
});

function Partners() {
  return (
    <>
      <PageHero
        title="Work with us"
        lead="We're early enough that the first few partners will change what we build. We haven't announced any yet."
      />
      <section className="container-q pb-24 md:pb-32">
        <Rows
          items={[
            {
              t: "Colleges and coaching centres",
              d: (
                <>
                  Help us shape{" "}
                  <Link
                    to="/products/quietora-campus"
                    className="text-ocean underline underline-offset-4"
                  >
                    Quietora Campus
                  </Link>
                  . Students choose to join, and you see how a group is doing, never one person.
                </>
              ),
            },
            {
              t: "Researchers",
              d: "If you study attention, learning or wellbeing, we'd like to talk about how to measure it without spying on anyone.",
            },
            {
              t: "Designers, engineers and people who know a field",
              d: "Try what we have, tell us where it's wrong, or build a piece of it with us.",
            },
          ]}
        />
      </section>
      <section className="border-t border-navy/15 bg-mist">
        <div className="container-q grid gap-12 py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-5xl">
              What do you have in mind?
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              A person reads this and writes back. We won&apos;t add you to a mailing list or pass
              on your details, and sending it commits you to nothing.
            </p>
          </div>
          <LeadForm
            kind="partnership"
            submitLabel="Send"
            fields={[
              { name: "organization", label: "Organisation", required: true },
              {
                name: "enquiryType",
                label: "I'm writing as",
                required: true,
                options: PARTNER_TYPES,
              },
              { name: "roleTitle", label: "Your role" },
              { name: "message", label: "What would you like to do together?", required: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}
