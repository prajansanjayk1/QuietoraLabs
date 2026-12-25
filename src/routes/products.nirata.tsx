import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BuyPlaceholder } from "@/components/nirata/BuyPlaceholder";
import { JoinWaitlist } from "@/components/nirata/sections";
import { AppWindow } from "@/components/site/AppImage";
import { FAQ } from "@/components/nirata/FAQ";
import { PageHero } from "@/components/nirata/primitives";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/nirata")({
  head: () =>
    pageMeta(
      "How Nirata works",
      "A tour of Nirata for Windows: focus sessions, blocking websites, apps and parts of sites, Strict, schedules, worlds, sound, tasks, privacy and the price.",
    ),
  component: Nirata,
});

type Chapter = { id: string; t: string; body: ReactNode; image?: string; alt?: string };

const CHAPTERS: Chapter[] = [
  {
    id: "session",
    t: "A session",
    image: "exam",
    alt: "The focus page in Nirata with the Exam profile, a goal typed in and Strict on",
    body: (
      <>
        <p>
          Choose how long, and how many rounds. Write what you&apos;ll work on if you like. Then
          hold the button until it starts. Before it does, you see how many sites and apps will
          close.
        </p>
        <p>
          A session carries on if the app or the whole computer restarts, so switching off is not a
          way around it. Watch it in the window, in full screen, or as a small timer that floats
          above your work.
        </p>
      </>
    ),
  },
  {
    id: "profiles",
    t: "Profiles",
    body: (
      <p>
        Student, Developer, Exam, Deep work, Reading, Writing and Digital detox come ready. Each has
        its own length and its own list of what to close. Change them, copy them, or save one as a
        file and give it to a friend.
      </p>
    ),
  },
  {
    id: "blocking",
    t: "Blocking",
    image: "blocks",
    alt: "The blocklists page with Discord, Steam, YouTube, Instagram, Reddit and X blocked during focus",
    body: (
      <>
        <p>
          Add a website or pick from the programs on your computer. For each one you decide when it
          closes: during a session, always, at certain hours, or after a daily limit.
        </p>
        <p>
          With our browser extension you can block only part of a site. Hide Shorts and keep the
          lectures. Hide the Instagram feed. Hide YouTube&apos;s suggestions and comments.
        </p>
        <p>Or turn it around: name the few sites you need, and everything else stays shut.</p>
      </>
    ),
  },
  {
    id: "blocked",
    t: "When you slip",
    image: "blockpage",
    alt: "The page shown for a blocked site, with the goal of the session and the time left",
    body: (
      <p>
        You will open a blocked site. Everyone does. Instead of the site you see what you were
        working on, how long is left, and a button that takes you back.
      </p>
    ),
  },
  {
    id: "strict",
    t: "Strict",
    image: "protect",
    alt: "The protection page, showing that each part of the blocking works",
    body: (
      <>
        <p>
          With Strict on, you can add blocks during a session but not take them away, pause or quit.
          You can also commit to a single rule for anything from 30 minutes to 30 days.
        </p>
        <p>
          Two things always work: the emergency exit, which opens everything after one minute of
          waiting, and uninstalling. If the app itself won&apos;t open, Restore access in the Start
          menu lifts every block.
        </p>
      </>
    ),
  },
  {
    id: "schedules",
    t: "Schedules",
    body: (
      <p>
        Pick days, hours and a profile, and it runs without you. It works past midnight too. When a
        day isn&apos;t going to plan, Skip today lets that one go.
      </p>
    ),
  },
  {
    id: "worlds",
    t: "Worlds and sound",
    image: "world-ocean",
    alt: "A session in Deep Ocean: jellyfish, light from above and a timer",
    body: (
      <>
        <p>
          Eight moving places for full screen, five styles of timer, 17 sounds to mix and 23 calm
          pieces of music. Add your own songs if you prefer. Sound can start and stop with your
          sessions.
        </p>
        <p>On an older laptop, choose lower quality, the battery saver, or a still picture.</p>
      </>
    ),
  },
  {
    id: "tasks",
    t: "Tasks",
    image: "tasks",
    alt: "The tasks page with fields for a task, a project, a day and minutes",
    body: (
      <p>
        Write down what has to be done, with a day and a rough number of minutes. Start a session
        straight from a task and the time is added to it. Ctrl+K finds any page, setting, profile or
        task.
      </p>
    ),
  },
  {
    id: "numbers",
    t: "Your numbers",
    image: "stats",
    alt: "The analytics page with seven days of screen time and focused time",
    body: (
      <p>
        Screen time and focused time by hour, by day, and over 7, 30 or 60 days. It is all kept on
        your computer. Export it, switch the recording off, or delete it.
      </p>
    ),
  },
  {
    id: "needs",
    t: "What you need",
    body: (
      <>
        <p>
          A computer with 64-bit Windows 10 or 11, and an account, made with Google or an email
          address. You need internet to sign in the first time. After that Nirata works offline.
        </p>
        <p>
          So far we&apos;ve tested blocking in Chrome, Edge and Firefox. Tests on ordinary Windows
          10 and 11 laptops are the next step.
        </p>
      </>
    ),
  },
];

const faqs = [
  {
    q: "Can I download it now?",
    a: "Not yet. Nirata is in development. The people on the waiting list get the first builds.",
  },
  {
    q: "Can I get around it?",
    a: "If you try hard enough, yes. A VPN or another device will always exist, and we keep an emergency exit on purpose. Nirata is there for the ordinary moments when your hand moves before you do.",
  },
  {
    q: "What if I need a blocked site urgently?",
    a: "Without Strict, end the session. With Strict, use the emergency exit under Protection. It takes one minute, and then everything opens.",
  },
  {
    q: "Does it read what I type or look at?",
    a: "No. It notes which app or website is in front and for how long, on your own computer. It never records keys, screenshots, messages, searches or page contents.",
  },
  {
    q: "Why Windows only?",
    a: "Because closing apps and sites properly is different work on every system, and we want to do one well. If you use something else, say so in the waiting list form. It helps us decide what comes next.",
  },
  {
    q: "Does the ₹299 renew by itself?",
    a: "No. You pay once for a year. When the year is over, you decide again.",
  },
];

function Nirata() {
  return (
    <>
      <PageHero
        title="How Nirata works"
        lead="Everything it does today, part by part. The pictures come from the development version, filled with made-up use."
      >
        <Button asChild size="lg">
          <Link to="/waitlist">Join the waiting list</Link>
        </Button>
        <a
          href="#pricing"
          className="font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          ₹299 for a year
        </a>
      </PageHero>

      <div className="container-q pb-24 md:pb-32 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-20">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-2.5">
            {[...CHAPTERS, { id: "pricing", t: "Price" }, { id: "questions", t: "Questions" }].map(
              (c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="text-muted-foreground hover:text-navy">
                    {c.t}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="space-y-24 md:space-y-32">
          {CHAPTERS.map((c) => (
            <section key={c.id} id={c.id} className="scroll-mt-24">
              <h2 className="text-3xl font-semibold text-navy md:text-5xl">{c.t}</h2>
              <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-muted-foreground">
                {c.body}
              </div>
              {c.image && <AppWindow name={c.image} alt={c.alt ?? ""} className="mt-10" />}
            </section>
          ))}

          <section id="pricing" className="scroll-mt-24">
            <h2 className="text-3xl font-semibold text-navy md:text-5xl">Price</h2>
            <p className="mt-6 font-display text-7xl font-semibold tracking-[-0.05em] text-navy md:text-9xl">
              ₹299
            </p>
            <p className="mt-3 text-2xl text-navy">per year, for everything on this page</p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              There is no automatic renewal. You can have all of it back within 7 days, as set out
              in our{" "}
              <Link to="/refunds" className="text-ocean underline underline-offset-4">
                refund policy
              </Link>
              . Nirata is still in development, so it isn&apos;t on sale yet.
            </p>
            <BuyPlaceholder />
          </section>

          <section id="questions" className="scroll-mt-24">
            <h2 className="mb-10 text-3xl font-semibold text-navy md:text-5xl">Questions</h2>
            <FAQ items={faqs} />
          </section>
        </div>
      </div>

      <JoinWaitlist />
    </>
  );
}
