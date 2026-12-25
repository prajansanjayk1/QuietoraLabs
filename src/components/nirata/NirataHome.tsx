import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlockingDemo } from "@/components/nirata/BlockingDemo";
import { BuyPlaceholder } from "@/components/nirata/BuyPlaceholder";
import { NirataJourney } from "@/components/nirata/NirataJourney";
import { NirataWord } from "@/components/nirata/NirataMark";
import { JoinWaitlist } from "@/components/nirata/sections";
import { LiveWorld } from "@/components/nirata/world/LiveWorld";
import { Session } from "@/components/nirata/world/Session";
import { WorldsExplorer } from "@/components/nirata/world/WorldsExplorer";
import { AppWindow } from "@/components/site/AppImage";

export const nirataMeta = [
  "Nirata by Quietora Labs: immerse yourself in what matters",
  "Nirata is a focus app for Windows, in development at Quietora Labs in India. It blocks distracting sites and apps and helps you stay with one thing.",
] as const;

const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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
            <Link to="/waitlist">Join the waiting list</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link to="/products/nirata">
              See how it works <ArrowRight />
            </Link>
          </Button>
        </div>
      </NirataJourney>

      <Session />
      <WorldsExplorer />

      <section className="bg-[#07131f] text-white">
        <div className="container-q grid gap-8 py-20 md:py-28 lg:grid-cols-[5fr_8fr] lg:gap-16">
          <h2 className="text-3xl font-semibold leading-tight md:text-4xl">
            Sound, if you want it.
          </h2>
          <div>
            <p className="text-2xl leading-snug text-white/90 md:text-[2rem]">
              Rainy Library. Midnight Coding. Exam Preparation. Peaceful Reading. Morning Study.
              Forest Retreat.
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Those are the mixes that come with it. Build your own from 17 sounds, play one of 23
              calm pieces, or add your own music. All of it is made on your computer, so it works
              without internet.
            </p>
          </div>
        </div>
      </section>

      <BlockingDemo />

      <section className="relative flex min-h-[max(100svh,40rem)] items-end overflow-hidden bg-[#03101f] text-white">
        <LiveWorld id="ocean" />
        <div className="absolute inset-x-0 bottom-0 h-4/5 bg-gradient-to-t from-[#020a14] to-transparent" />
        <div className="container-q relative pb-16 pt-60 md:pb-24">
          <h2 className="max-w-5xl text-[2.6rem] font-semibold leading-[1] md:text-[clamp(4rem,7vw,7rem)]">
            Hard to give in. Never impossible to get out.
          </h2>
          <div className="mt-8 grid max-w-4xl gap-6 text-lg leading-relaxed text-white/85 md:mt-12 md:grid-cols-2 md:gap-14">
            <p>
              Turn on Strict and you can add blocks but not remove them until the session ends. Or
              commit to a single rule, from thirty minutes to thirty days. No short clips until the
              exams are over, for example.
            </p>
            <p>
              There is always an emergency exit. It makes you wait one minute, and then everything
              opens. You can also uninstall Nirata at any time, even while something is locked.
            </p>
          </div>
        </div>
      </section>

      <section className="container-q py-28 md:py-40">
        <h2 className="max-w-4xl text-4xl font-semibold leading-[1.02] text-navy md:text-7xl">
          You can see your week. We can&apos;t.
        </h2>
        <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-[8fr_5fr] lg:items-center lg:gap-16">
          <AppWindow
            name="stats"
            alt="The analytics page in Nirata with seven days of screen time and focused time"
          />
          <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
            Screen time and focused time, day by day. An app that watches your screen should tell
            you what it writes down, so here is the whole list. You can switch recording off, leave
            out single sites, or delete all of it.
          </p>
        </div>
        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-3">
          {[
            {
              t: "Kept on your computer",
              l: [
                "Which app or site was in front, and for how long",
                "Your sessions and what you wrote for them",
                "How often something was blocked",
                "Your tasks",
              ],
            },
            {
              t: "Never recorded",
              l: [
                "What you type, or your clipboard",
                "Pictures of your screen",
                "Messages, searches and page contents",
                "Passwords",
              ],
            },
            {
              t: "Sent to us",
              l: [
                "Your email address and the times you sign in",
                "The version of the app you use",
                "Your settings and blocklists, only if you turn sync on",
              ],
            },
          ].map((c) => (
            <div key={c.t}>
              <h3 className="text-2xl font-semibold text-navy">{c.t}</h3>
              <ul className="mt-4 text-lg text-muted-foreground">
                {c.l.map((i) => (
                  <li key={i} className="border-t border-navy/15 py-3">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#dff1f1]">
        <div className="container-q grid gap-14 py-24 md:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="font-display text-[6.5rem] font-semibold leading-none tracking-[-0.05em] text-navy md:text-[clamp(9rem,15vw,15rem)]">
              ₹299
            </p>
            <p className="mt-4 text-2xl text-navy">for a year. About 82 paise a day.</p>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              One plan with everything in it. It doesn&apos;t renew by itself, and you get all of it
              back if you ask within 7 days. It isn&apos;t on sale yet.
            </p>
            <BuyPlaceholder />
          </div>
          <div className="lg:pt-6">
            <h2 className="text-3xl font-semibold text-navy md:text-4xl">Where it is today</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Nirata is at version 0.10. The blocking, sessions, worlds and sound you see here all
              run. Our automatic tests pass on Windows Server, with Chrome, Edge and Firefox.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              What we haven&apos;t done is run it on enough ordinary Windows 10 and 11 laptops, with
              all the odd things real laptops have on them. That comes next, and it&apos;s why we
              need a waiting list.
            </p>
          </div>
        </div>
      </section>

      <JoinWaitlist />
    </>
  );
}
