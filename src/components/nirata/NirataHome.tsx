import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlockingDemo } from "@/components/nirata/BlockingDemo";
import { DownloadBand } from "@/components/nirata/DownloadBand";
import { ParentMode } from "@/components/nirata/ParentMode";
import { Plans } from "@/components/nirata/Plans";
import { NirataJourney } from "@/components/nirata/NirataJourney";
import { NirataWord } from "@/components/nirata/NirataMark";
import { LiveWorld } from "@/components/nirata/world/LiveWorld";
import { Session } from "@/components/nirata/world/Session";
import { WorldsExplorer } from "@/components/nirata/world/WorldsExplorer";
import { AppWindow } from "@/components/site/AppImage";

export const nirataMeta = [
  "Nirata: focus app and website blocker for students",
  "Nirata blocks distracting websites and apps while you study on a Windows laptop. Parent mode lets a parent set limits from their phone. From ₹299 a year, made in India.",
] as const;

const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function NirataHome() {
  return (
    <>
      <NirataJourney lines={["Put the noise behind you.", "Stay with one thing."]}>
        <h1 className="text-center text-navy md:text-left">
          <span className="sr-only">Nirata, the focus app for students</span>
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
          A focus app that closes off distracting sites and apps while you work or study. For
          Windows now, Linux soon, with a parent mode for families.
        </p>
        <div
          className="enter mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-9 md:justify-start"
          style={after(700)}
        >
          <Button asChild size="lg">
            <Link to="/download">Download Nirata</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link to="/products/nirata">
              See how it works <ArrowRight />
            </Link>
          </Button>
        </div>
      </NirataJourney>

      <TwoWays />

      <Session />
      <WorldsExplorer />

      <section className="bg-[#07131f] text-white">
        <div className="container-q pb-24 pt-8 md:pb-36">
          <div className="grid gap-10 border-t border-white/10 pt-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
                Sound, if you want it.
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">
                Six mixes come with it. Build your own from 17 sounds, play one of 23 calm pieces,
                or add your own music. All of it is made on your computer, so it works without
                internet.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {MIXES.map((m, i) => (
                <li
                  key={m}
                  className="glass-dark flex aspect-[4/3] flex-col justify-between rounded-2xl p-4 md:p-5"
                >
                  <span className="flex h-6 items-end gap-[3px]" aria-hidden>
                    {[0.5, 0.9, 0.35, 0.7, 1, 0.45, 0.8].map((h, j) => (
                      <span
                        key={j}
                        className="w-[3px] rounded-full bg-mint"
                        style={{ height: `${Math.max(0.2, (h + i * 0.13) % 1) * 100}%` }}
                      />
                    ))}
                  </span>
                  <span className="text-lg font-medium leading-tight md:text-xl">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <BlockingDemo />

      <section className="relative flex min-h-[max(100svh,40rem)] items-end overflow-hidden bg-[#03101f] text-white">
        <LiveWorld id="ocean" />
        <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-[#020a14] to-transparent" />
        <div className="container-q relative pb-16 pt-60 md:pb-24">
          <h2 className="max-w-5xl text-[2.6rem] font-semibold leading-[1] md:text-[clamp(4rem,7vw,7rem)]">
            Hard to give in. Hard to switch off.
          </h2>
          <div className="mt-8 grid max-w-5xl gap-6 text-lg leading-relaxed text-white/85 md:mt-12 md:grid-cols-3 md:gap-10">
            <p>
              Turn on Strict and you can add blocks but not remove them until the session ends. Or
              commit to a single rule, from thirty minutes to thirty days.
            </p>
            <p>
              Tamper protection goes further. Quitting Nirata, changing its rules or removing it
              needs a code from an authenticator app. On a student&apos;s own laptop that is their
              phone. In parent mode it is the parent&apos;s.
            </p>
            <p>
              Without tamper protection there is always an emergency exit. It makes you wait one
              minute, and then everything opens.
            </p>
          </div>
        </div>
      </section>

      <ParentMode />

      <section className="container-q py-28 md:py-40">
        <div className="grid gap-12 lg:grid-cols-[5fr_8fr] lg:gap-16">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
              You can see your week. We can&apos;t.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
              An app that watches your screen should tell you what it writes down, so here is the
              whole list. You can switch recording off, leave out single sites, or delete all of it.
            </p>
          </div>
          <AppWindow
            name="stats"
            alt="The analytics page in Nirata with seven days of screen time and focused time"
          />
        </div>
        <div className="mt-16 divide-y divide-navy/15 border-y border-navy/15 md:mt-24">
          {PRIVACY.map((c) => (
            <div key={c.t} className="grid gap-4 py-8 md:grid-cols-[16rem_1fr] md:gap-10">
              <h3 className="flex items-center gap-3 text-2xl font-semibold text-navy">
                <span className={`size-2.5 rounded-full ${c.dot}`} />
                {c.t}
              </h3>
              <ul className="flex flex-wrap gap-2.5">
                {c.l.map((i) => (
                  <li
                    key={i}
                    className="rounded-full border border-navy/15 bg-white px-4 py-2 text-[1.05rem] text-navy/85"
                  >
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="scroll-mt-16 bg-[#dff1f1]">
        <div className="container-q py-24 md:py-32">
          <div className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end">
            <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-7xl">
              Two plans. Paid once a year.
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Nirata is in testing, with a new build every few days. The blocking, sessions, worlds
              and sound all run. We are testing it on ordinary Windows 10 and 11 laptops next, so it
              isn&apos;t on sale yet.
            </p>
          </div>
          <Plans className="mt-14" />
        </div>
      </section>

      <DownloadBand />
    </>
  );
}

const MIXES = [
  "Rainy Library",
  "Midnight Coding",
  "Exam Preparation",
  "Peaceful Reading",
  "Morning Study",
  "Forest Retreat",
];

const PRIVACY = [
  {
    t: "Kept on your computer",
    dot: "bg-mint",
    l: [
      "Which app or site was in front, and for how long",
      "Your sessions and what you wrote for them",
      "How often something was blocked",
      "Your tasks",
    ],
  },
  {
    t: "Never recorded",
    dot: "bg-destructive",
    l: [
      "What you type, or your clipboard",
      "Pictures of your screen",
      "Messages, searches and page contents",
      "Passwords",
    ],
  },
  {
    t: "Sent to us",
    dot: "bg-ocean",
    l: [
      "Your email address and the times you sign in",
      "The version of the app you use",
      "Your settings and blocklists, only if you turn sync on",
      "In parent mode, the limits, requests and weekly totals your parent app shows",
    ],
  },
];

/** Students set their own rules. Parents set them for a child. */
function TwoWays() {
  const ways = [
    {
      n: "01",
      who: "For students",
      t: "Your rules, kept by you.",
      d: "Block what pulls you away, start a session, and lock it with your own authenticator app if you don't trust yourself at midnight.",
      price: "₹299 a year",
      href: "/products/nirata",
      cta: "See how it works",
    },
    {
      n: "02",
      who: "For parents",
      t: "Their rules, kept from your phone.",
      d: "Link your child's laptop to the parent app. Set daily limits, answer requests to open apps, and read a report every week.",
      price: "₹499 a year, 7 days free",
      href: "#parents",
      cta: "See parent mode",
    },
  ];
  return (
    <section className="bg-mist">
      <div className="container-q py-24 md:py-32">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
          One app, set up two ways.
        </h2>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {ways.map((w) => (
            <article
              key={w.n}
              className="group flex flex-col rounded-3xl border border-navy/10 bg-white p-7 shadow-soft transition-shadow hover:shadow-lift md:p-10"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm text-ocean">{w.n}</span>
                <span className="eyebrow text-muted-foreground">{w.who}</span>
              </div>
              <h3 className="mt-12 text-3xl font-semibold leading-tight text-navy md:text-4xl">
                {w.t}
              </h3>
              <p className="mb-10 mt-4 text-lg leading-relaxed text-muted-foreground">{w.d}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-navy/10 pt-6">
                <span className="font-semibold text-navy">{w.price}</span>
                <a
                  href={w.href}
                  className="inline-flex items-center gap-2 font-medium text-ocean underline-offset-8 group-hover:underline"
                >
                  {w.cta} <ArrowRight className="size-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
