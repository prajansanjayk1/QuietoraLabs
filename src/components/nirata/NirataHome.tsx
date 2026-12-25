import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NirataJourney } from "@/components/nirata/NirataJourney";
import { Evening } from "@/components/nirata/Evening";
import { NirataWord } from "@/components/nirata/NirataMark";
import { JoinWaitlist, Rows, WideScene } from "@/components/nirata/sections";
import { Worlds } from "@/components/nirata/Worlds";
import { AppImage, AppWindow } from "@/components/site/AppImage";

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

      <WideScene
        name="world-mountain"
        alt="A session in Nirata: mountains at dusk with a timer in the middle of the screen"
        caption="A focus session in Mountain Retreat. This and every picture below is the app itself, in its development version."
      />

      <Evening />
      <Worlds />

      <section className="container-q py-24 md:py-36">
        <div className="grid gap-12 lg:grid-cols-[5fr_8fr] lg:gap-16">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-5xl">
              Close the whole site, or only the bad half of it.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              You need YouTube for the lecture. You don&apos;t need Shorts. Nirata can tell the two
              apart.
            </p>
            <Link
              to="/products/nirata"
              hash="blocking"
              className="mt-6 inline-block text-lg font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              How blocking works
            </Link>
          </div>
          <AppWindow
            name="blocks"
            alt="The blocklists page in Nirata with Discord, Steam, YouTube, Instagram and Reddit blocked during focus"
          />
        </div>
        <div className="mt-20 md:mt-28">
          <Rows
            items={[
              {
                t: "Whole websites",
                d: "During a session, always, or once a daily limit runs out.",
              },
              {
                t: "Parts of a website",
                d: "Shorts and Reels, YouTube suggestions and comments, and the feeds on Instagram, X, Reddit and LinkedIn. This part needs our browser extension.",
              },
              {
                t: "Games and other programs",
                d: "Nirata lists what is installed on your computer. You tick the ones to keep shut.",
              },
              {
                t: "Everything except a few",
                d: "Name the sites you need for the exam, and nothing else opens.",
              },
            ]}
          />
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0a1f1a] text-white">
        <AppImage
          name="scene-forest"
          alt=""
          sizes="100vw"
          className="absolute inset-0 h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07150f]/90 to-[#07150f]/20" />
        <div className="container-q relative py-28 md:py-48">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.02] md:text-7xl">
            Hard to give in. Never impossible to get out.
          </h2>
          <div className="mt-10 grid max-w-4xl gap-8 text-lg leading-relaxed text-white/80 md:grid-cols-2 md:gap-14">
            <p>
              Turn on Strict and you can add blocks but not remove them until the session ends. Or
              commit to a single rule, from thirty minutes to thirty days. No Shorts until the exams
              are over, for example.
            </p>
            <p>
              There is always an emergency exit. It makes you wait one minute, and then everything
              opens. You can also uninstall Nirata at any time, even while something is locked.
            </p>
          </div>
        </div>
      </section>

      <section className="container-q py-24 md:py-36">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
          An app that watches your screen should tell you what it writes down.
        </h2>
        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-3">
          <div>
            <h3 className="text-xl font-semibold text-navy">Kept on your computer</h3>
            <ul className="mt-5 space-y-3 text-lg text-muted-foreground">
              <li>Which app or site was in front, and for how long</li>
              <li>Your sessions and what you wrote for them</li>
              <li>How often something was blocked</li>
              <li>Your tasks</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-navy">Never recorded</h3>
            <ul className="mt-5 space-y-3 text-lg text-muted-foreground">
              <li>What you type, or your clipboard</li>
              <li>Pictures of your screen</li>
              <li>Messages, searches and page contents</li>
              <li>Passwords</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-navy">Sent to us</h3>
            <ul className="mt-5 space-y-3 text-lg text-muted-foreground">
              <li>Your email address and the times you sign in</li>
              <li>The version of the app you use</li>
              <li>Your settings and blocklists, only if you turn sync on</li>
            </ul>
          </div>
        </div>
        <p className="mt-12 text-lg text-muted-foreground">
          You can switch recording off, leave out single sites, or delete all of it.
        </p>
      </section>

      <section className="border-y border-navy/15 bg-mist">
        <div className="container-q grid gap-14 py-24 md:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="font-display text-7xl font-semibold tracking-[-0.05em] text-navy md:text-[8.5rem] md:leading-none">
              ₹299
            </p>
            <p className="mt-4 text-2xl text-navy">for a year. About 82 paise a day.</p>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              One plan with everything in it. It doesn&apos;t renew by itself, and you get all of it
              back if you ask within 7 days. It isn&apos;t on sale yet.
            </p>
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
