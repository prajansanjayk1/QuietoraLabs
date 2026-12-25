import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NirataJourney } from "@/components/nirata/NirataJourney";
import { CornerWaves, NirataWord } from "@/components/nirata/NirataMark";
import { Reveal } from "@/components/site/primitives";
import { PORTFOLIO } from "@/lib/portfolio";

export const nirataMeta = [
  "Nirata by Quietora Labs — Immerse yourself in what matters",
  "Nirata is a focus app for Windows, in development at Quietora Labs in India. It blocks distracting sites and apps and helps you stay with one thing.",
] as const;

const does = [
  {
    t: "Blocks what pulls you away",
    d: "Choose the websites and Windows apps to close off, for one session or on a schedule.",
  },
  {
    t: "Holds one session at a time",
    d: "Pick a length and begin. A short Pomodoro, fifty minutes of deep work, or a long exam sitting.",
  },
  {
    t: "Shows where the time went",
    d: "See when you focus best and what interrupts you. It is designed to stay on your own device.",
  },
];

const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const others = PORTFOLIO.filter((p) => p.slug !== "focus");

export function NirataHome() {
  return (
    <>
      <NirataJourney lines={["Put the noise behind you.", "Stay with one thing."]}>
        <h1 className="text-center text-navy md:text-left">
          <span className="sr-only">Nirata</span>
          <NirataWord
            arriving
            className="mx-auto w-[min(68vw,17rem)] md:mx-0 md:w-full md:max-w-[29rem]"
          />
        </h1>
        <p
          className="enter mt-5 text-center font-display text-[1.35rem] leading-snug text-navy md:mt-7 md:text-left md:text-[1.9rem]"
          style={after(420)}
        >
          Immerse yourself in{" "}
          <span className="relative whitespace-nowrap font-semibold text-ocean">
            what matters.
            <svg
              viewBox="0 0 306 24"
              className="absolute -bottom-3 left-0 w-full md:-bottom-4"
              aria-hidden
            >
              <path
                d="M4 18C90 5 200 3 303 11"
                pathLength={1}
                fill="none"
                stroke="var(--mint)"
                strokeWidth="5"
                strokeLinecap="round"
                className="enter-line"
                style={after(900)}
              />
            </svg>
          </span>
        </p>
        <p
          className="enter mx-auto mt-8 max-w-md text-center text-base leading-relaxed text-muted-foreground md:mx-0 md:mt-10 md:text-left md:text-lg"
          style={after(560)}
        >
          A focus app for Windows that closes off distracting sites and apps while you work or
          study. In development at Quietora Labs.
        </p>
        <div
          className="enter mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-9 md:justify-start"
          style={after(700)}
        >
          <Button asChild size="lg">
            <Link to="/products/nirata" hash="early-access">
              Join early access
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link to="/products/nirata">
              See how it works <ArrowRight />
            </Link>
          </Button>
        </div>
      </NirataJourney>

      <section className="bg-[linear-gradient(180deg,#eefaf8_0%,var(--background)_60%)]">
        <div className="container-q py-20 md:py-28">
          <h2 className="max-w-xl text-3xl font-semibold leading-[1.1] text-navy md:text-[2.75rem]">
            Three things, done quietly.
          </h2>
          <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-12">
            {does.map((f, i) => (
              <Reveal key={f.t} delay={i * 80}>
                <h3 className="text-xl font-semibold text-navy">{f.t}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container-q grid gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-3xl font-semibold leading-[1.1] text-navy md:text-[2.75rem]">
              Made by Quietora Labs
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
              We are a small, independent software studio in India. Most software is built to take
              more of your attention. We build the kind that gives it back, and we say plainly when
              something isn&apos;t ready yet.
            </p>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-1.5 font-medium text-ocean underline-offset-4 hover:underline"
            >
              Read our story <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div>
            <p className="text-muted-foreground">Also on our desk</p>
            <ul className="mt-3 border-t border-border">
              {others.map((p) => (
                <li key={p.slug} className="border-b border-border">
                  <Link to={p.to} className="group flex items-start justify-between gap-6 py-6">
                    <span>
                      <span className="block font-display text-xl font-semibold text-navy group-hover:text-ocean">
                        {p.name}
                      </span>
                      <span className="mt-1 block text-muted-foreground">
                        {p.tagline} {p.status}.
                      </span>
                    </span>
                    <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-ocean transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#f6fafe]">
        <CornerWaves />
        <div className="container-q relative py-24 text-center md:py-32">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold leading-[1.1] text-navy md:text-5xl">
            Be among the first to try Nirata.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground">
            Leave your email and we&apos;ll write when there is a Windows test build for you. Nirata
            will be ₹299 per year, with no automatic renewal.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/products/nirata" hash="early-access">
              Join early access
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
