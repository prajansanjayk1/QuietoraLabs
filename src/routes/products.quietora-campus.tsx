import { createFileRoute } from "@tanstack/react-router";
import { Rows } from "@/components/nirata/sections";
import { AppImage } from "@/components/site/AppImage";
import { FAQ } from "@/components/site/FAQ";
import { LeadForm } from "@/components/site/LeadForm";
import { PageHero } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { PARTNER_TYPES } from "@/lib/lead-schema";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/quietora-campus")({
  head: () =>
    pageMeta(
      "Quietora Campus, a proposal for colleges",
      "A proposed way for colleges, bootcamps and coaching centres to support focus. Students choose to join, and nobody sees what one student does.",
    ),
  component: Campus,
});

const measure = [
  "Focused minutes for the whole group, per week",
  "How many students finish the sessions they plan",
  "Short, anonymous check-ins on focus and stress, if a student wants to answer",
  "Which hours are hardest, once a group is large enough to hide each person in it",
];
const never = [
  "Which sites or apps a student opens",
  "Screenshots, typing, messages or page contents",
  "Location, contacts, camera or microphone",
  "Rankings, leaderboards or reports about one student",
];

const faqs = [
  {
    q: "Can we use it now?",
    a: "No. It is a proposal. We're talking with institutions about how a first pilot should work, and none has started.",
  },
  {
    q: "Can staff see what one student is doing?",
    a: "No. Only numbers for a group are shown, and only when the group is large enough.",
  },
  {
    q: "Can we make it compulsory?",
    a: "No. Each student has to say yes, and can leave at any time without giving a reason.",
  },
  {
    q: "What does it cost?",
    a: "There is no fixed price. We'd agree it with you as part of a pilot.",
  },
];

function Campus() {
  return (
    <>
      <PageHero
        title="Help a whole college focus, without watching anyone."
        lead="Quietora Campus is a proposal for colleges, coding bootcamps and coaching centres. It would bring Nirata to the students who want it."
      >
        <Button asChild size="lg">
          <a href="#pilot-interest">Talk to us about a pilot</a>
        </Button>
        <span className="text-muted-foreground">No pilot has started yet.</span>
      </PageHero>

      <AppImage
        name="scene-study"
        alt=""
        sizes="100vw"
        eager
        className="aspect-[4/3] object-cover sm:aspect-[5/2]"
      />

      <section className="container-q grid gap-14 py-24 md:grid-cols-2 md:gap-20 md:py-36">
        <div>
          <h2 className="text-3xl font-semibold leading-tight text-navy md:text-4xl">
            What an institution would see
          </h2>
          <ul className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
            {measure.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl font-semibold leading-tight text-navy md:text-4xl">
            What nobody would ever see
          </h2>
          <ul className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
            {never.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-navy/15 bg-mist">
        <div className="container-q py-24 md:py-32">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
            How a pilot would go
          </h2>
          <div className="mt-14">
            <Rows
              items={[
                {
                  t: "We talk",
                  d: "About your students, the size of the group, and what you want to change.",
                },
                {
                  t: "We agree on paper",
                  d: "What is measured, for how long, and how students are asked.",
                },
                {
                  t: "Students are invited",
                  d: "They read what it does in plain words, and choose. Leaving is one click.",
                },
                {
                  t: "We look at it together",
                  d: "You see the group's numbers, and we both decide whether to go on.",
                },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="container-q py-24 md:py-32">
        <h2 className="mb-10 text-4xl font-semibold leading-[1.04] text-navy md:text-5xl">
          Questions
        </h2>
        <FAQ items={faqs} />
      </section>

      <section id="pilot-interest" className="scroll-mt-16 border-t border-navy/15 bg-mist">
        <div className="container-q grid gap-12 py-24 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-5xl">
              Tell us about your institution.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              This is the start of a conversation. It commits you to nothing.
            </p>
          </div>
          <LeadForm
            kind="partnership"
            submitLabel="Send"
            initial={{ "details.interest": "Quietora Campus pilot" }}
            fields={[
              { name: "organization", label: "Institution", required: true },
              { name: "enquiryType", label: "What kind", required: true, options: PARTNER_TYPES },
              {
                name: "roleTitle",
                label: "Your role",
                placeholder: "Dean, director, head of department",
              },
              {
                name: "details.cohort",
                label: "How many students, roughly",
                options: ["Under 100", "100–500", "500–2,000", "2,000+"],
              },
              { name: "message", label: "What would you like to improve?", required: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}
