import type { CSSProperties, ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { FAQ } from "@/components/nirata/FAQ";
import { CornerWaves, NirataMark, NirataWord } from "@/components/nirata/NirataMark";
import { Button } from "@/components/ui/button";
import { LINUX_TARGETS, WINDOWS } from "@/lib/nirata-offer";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/download")({
  head: () =>
    pageMeta(
      "Download Nirata for Windows and Linux",
      "Get Nirata, the focus app from Quietora Labs, for 64-bit Windows 10 and 11. A Linux version for Ubuntu, Debian, Fedora, Arch and others is on the way.",
    ),
  component: Download,
});

/** Rises into place as the page opens, `ms` after the first part. */
const rise = (ms: number): { className: string; style: CSSProperties } => ({
  className: "animate-in fade-in slide-in-from-bottom-6 duration-1000",
  style: { animationDelay: `${ms}ms`, animationFillMode: "both" },
});

function WindowsLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M3 5.1 10.4 4v7.1H3V5.1Zm0 13.8 7.4 1.1v-7H3v5.9Zm8.3 1.2L21 21.5V13H11.3v7.1Zm0-16.2V11H21V2.5l-9.7 1.4Z" />
    </svg>
  );
}

function PenguinLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 2c-2.3 0-3.8 1.9-3.8 4.6 0 1.3.3 2.2-.4 3.6-.8 1.6-2.8 3.8-2.8 6.6 0 .6.1 1.2.4 1.7-.7.4-1.4 1-1.4 1.8 0 1 1.3 1.4 3 1.6 1.1.1 2-.4 2.6-.9h4.8c.6.5 1.5 1 2.6.9 1.7-.2 3-.6 3-1.6 0-.8-.7-1.4-1.4-1.8.3-.5.4-1.1.4-1.7 0-2.8-2-5-2.8-6.6-.7-1.4-.4-2.3-.4-3.6C15.8 3.9 14.3 2 12 2Zm-1.6 4.2c.5 0 .8.5.8 1.1s-.3 1.1-.8 1.1-.8-.5-.8-1.1.3-1.1.8-1.1Zm3.2 0c.5 0 .8.5.8 1.1s-.3 1.1-.8 1.1-.8-.5-.8-1.1.3-1.1.8-1.1ZM12 9.4c.9 0 2 .5 2 .9s-1.1 1.2-2 1.2-2-.8-2-1.2.9-.9 2-.9Zm-2.6 3.3c.8.6 1.7.9 2.6.9s1.8-.3 2.6-.9c.9 1.2 1.6 2.6 1.6 4 0 1.9-1.9 2.8-4.2 2.8s-4.2-.9-4.2-2.8c0-1.4.7-2.8 1.6-4Z" />
    </svg>
  );
}

/** A laptop with Nirata open, drawn from the logo. */
function Laptop() {
  return (
    <div className="relative mx-auto w-full max-w-[34rem]" aria-hidden>
      <div className="rounded-t-[1.6rem] bg-navy p-[3.2%] shadow-lift">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[0.9rem] bg-[linear-gradient(180deg,#f6fafe_0%,#dff1f1_70%,#bfe6e6_100%)]">
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-[linear-gradient(180deg,transparent,#86cbd2)] opacity-60" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="flex flex-col items-center gap-[6%] w-full">
              <NirataMark className="w-[30%] animate-q-float" />
              <NirataWord className="w-[34%] text-navy" />
            </div>
          </div>
          <div className="absolute inset-x-[6%] top-[6%] flex items-center justify-between text-[0.6rem] text-navy/60 md:text-xs">
            <span>Focus, round 1 of 3</span>
            <span className="font-[Unbounded]">50:00</span>
          </div>
        </div>
      </div>
      <div className="relative -mx-[7%] h-4 rounded-b-[1.2rem] bg-[linear-gradient(180deg,#1b3a5c,#0c2441)] md:h-5">
        <div className="absolute left-1/2 top-0 h-1.5 w-1/5 -translate-x-1/2 rounded-b-lg bg-black/25" />
      </div>
      <div className="mx-auto mt-3 h-6 w-4/5 rounded-full bg-navy/15 blur-xl" />
    </div>
  );
}

const STEPS: ReactNode[] = [
  <>
    Open <span className="font-medium text-navy">{WINDOWS.file}</span>. This development build
    isn&apos;t signed yet, so Windows says the publisher is unknown. Choose More info, then Run
    anyway.
  </>,
  "Allow administrator permission. Setup needs it once. After that the app runs with ordinary rights, and a small Windows service writes the blocking rules.",
  "Choose whether Nirata starts with Windows and whether you want a desktop shortcut. Both stay off unless you tick them.",
  "Sign in with Google or an email address, and pick Student or Parent.",
  "Add the browser extension from Settings, Browsers, so you can block parts of sites too.",
];

const CHANGES = [
  {
    what: "A marked section of the Windows hosts file",
    why: "Blocks sites in every browser and app",
  },
  {
    what: "Blocking rules for Chrome, Edge, Brave and Vivaldi",
    why: "Blocks sites in private windows too",
  },
  {
    what: "A small Windows service, Nirata Helper",
    why: "Writes the rules, and runs only while the app is open",
  },
  {
    what: "A startup entry, only if you tick it",
    why: "Opens Nirata when Windows starts",
  },
];

const NEW = [
  "A notification centre for new versions and messages from us. Its count hides while you focus.",
  "You can change your password while signed in, with a code if two-step sign-in is on.",
  "Blocklists show what is blocked at this moment, not only what is set.",
  "One name per website, so twitter.com and x.com are one entry.",
];

const FAQS = [
  {
    q: "How do I know the file is the real one?",
    a: "Every build comes with a list of SHA-256 checksums. In PowerShell, run Get-FileHash on the file and compare the result with the list.",
  },
  {
    q: "How do I update?",
    a: "Run the newer setup. It closes Nirata first, and your blocks, history and sign-in stay as they are. The app also tells you when a new version is out.",
  },
  {
    q: "How do I remove it?",
    a: "Windows Settings, Apps, Nirata. Your blocks and history stay unless you tick the box to delete them. On a laptop in parent mode, or with tamper protection on, removing it needs the code from the authenticator app that holds the lock.",
  },
  {
    q: "Is it one download for students and parents?",
    a: "Yes. The same setup installs both. You choose Student or Parent the first time Nirata opens, and the parent app goes on the parent's phone.",
  },
  {
    q: "When is the Linux version coming?",
    a: "It is being built now. Join the waiting list and choose Linux, and we will write to you when the first build is ready.",
  },
];

export function Download() {
  const ready = WINDOWS.url !== "";
  const windowsButton = ready ? (
    <a href={WINDOWS.url} download>
      <ArrowDown /> Download for Windows
    </a>
  ) : (
    <Link to="/waitlist">Get the Windows build</Link>
  );

  return (
    <>
      <section className="relative -mt-16 overflow-hidden bg-[#f6fafe] pt-16">
        <CornerWaves />
        <div className="container-q relative grid items-center gap-14 pb-24 pt-14 md:pb-32 md:pt-20 lg:grid-cols-[6fr_6fr] lg:gap-10">
          <div>
            <h1
              style={rise(0).style}
              className={`${rise(0).className} text-[3rem] font-semibold leading-[0.98] text-navy md:text-[clamp(4.5rem,7.4vw,7.2rem)]`}
            >
              Nirata, on{" "}
              <span className="relative whitespace-nowrap text-ocean">
                your laptop.
                <svg
                  viewBox="0 0 306 24"
                  className="absolute -bottom-2 left-0 w-full md:-bottom-4"
                  aria-hidden
                >
                  <path
                    d="M4 18C90 5 200 3 303 11"
                    fill="none"
                    stroke="var(--mint)"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p
              style={rise(160).style}
              className={`${rise(160).className} mt-10 max-w-md text-lg leading-relaxed text-muted-foreground md:text-xl`}
            >
              One download for students and parents. You choose which the first time it opens.
            </p>
            <div
              style={rise(300).style}
              className={`${rise(300).className} mt-9 flex flex-wrap items-center gap-3`}
            >
              <Button asChild size="lg">
                {windowsButton}
              </Button>
              <Button asChild size="lg" variant="ghost">
                <a href="#linux">
                  Linux is on the way <ArrowRight />
                </a>
              </Button>
            </div>
            <p
              style={rise(420).style}
              className={`${rise(420).className} mt-6 text-sm text-muted-foreground`}
            >
              Version {WINDOWS.version} for 64-bit Windows 10 and 11.{" "}
              {ready ? "A development build." : "The first builds go to the waiting list."}
            </p>
          </div>
          <div {...rise(200)}>
            <Laptop />
          </div>
        </div>
      </section>

      <section className="bg-mist">
        <div className="container-q py-24 md:py-32">
          <h2 className="max-w-3xl text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
            Pick your system.
          </h2>
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <article className="flex flex-col rounded-3xl border border-navy/10 bg-white p-7 shadow-soft transition-shadow hover:shadow-lift md:p-10">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm text-ocean">01</span>
                <span className="eyebrow text-muted-foreground">Ready to test</span>
              </div>
              <WindowsLogo className="mt-10 size-12 text-ocean" />
              <h3 className="mt-6 text-4xl font-semibold text-navy md:text-5xl">Windows</h3>
              <ul className="mb-10 mt-6 text-lg text-muted-foreground">
                <li className="flex justify-between gap-4 border-t border-navy/10 py-3">
                  <span>Version</span>
                  <span className="text-navy">{WINDOWS.version}</span>
                </li>
                <li className="flex justify-between gap-4 border-t border-navy/10 py-3">
                  <span>Works on</span>
                  <span className="text-right text-navy">64-bit Windows 10 and 11</span>
                </li>
                <li className="flex justify-between gap-4 border-y border-navy/10 py-3">
                  <span>Installer</span>
                  <span className="text-right text-navy">{WINDOWS.file}</span>
                </li>
              </ul>
              <Button asChild size="lg" className="mt-auto w-full">
                {windowsButton}
              </Button>
            </article>

            <article
              id="linux"
              className="relative flex scroll-mt-20 flex-col overflow-hidden rounded-3xl bg-navy p-7 text-white shadow-lift md:p-10"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-mint/25 blur-3xl"
              />
              <div className="relative flex items-baseline justify-between">
                <span className="font-mono text-sm text-mint">02</span>
                <span className="eyebrow text-mint">Coming soon</span>
              </div>
              <PenguinLogo className="relative mt-10 size-12 text-mint" />
              <h3 className="relative mt-6 text-4xl font-semibold md:text-5xl">Linux</h3>
              <ul className="relative mb-10 mt-6 text-lg">
                {LINUX_TARGETS.map((t, i) => (
                  <li
                    key={t.format}
                    className={`flex justify-between gap-4 border-t border-white/15 py-3 ${i === LINUX_TARGETS.length - 1 ? "border-b" : ""}`}
                  >
                    <span className="text-white/85">{t.name}</span>
                    <span className="text-mint">{t.format}</span>
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" variant="mint" className="relative mt-auto w-full">
                <Link to="/waitlist">Tell me when it&apos;s ready</Link>
              </Button>
            </article>
          </div>
        </div>
      </section>

      <section className="container-q grid gap-14 py-28 md:py-40 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div>
          <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
            Set up in five steps.
          </h2>
          <h3 className="mt-12 text-2xl font-semibold text-navy">What you need</h3>
          <ul className="mt-4 text-lg text-muted-foreground">
            {WINDOWS.needs.map((n) => (
              <li key={n} className="border-t border-navy/15 py-3">
                {n}
              </li>
            ))}
          </ul>
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li
              key={i}
              className="grid grid-cols-[4rem_1fr] gap-4 border-t border-navy/15 py-8 last:border-b"
            >
              <span className="font-display text-5xl font-semibold leading-none tracking-[-0.05em] text-ocean">
                {i + 1}
              </span>
              <p className="text-lg leading-relaxed text-navy/85">{s}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#07131f] text-white">
        <div className="container-q grid gap-14 py-24 md:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
              What setup changes, and how it goes back.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">
              Quit Nirata, use Restore access in the Start menu, or uninstall it, and each of these
              is put back. Your own hosts entries and your company&apos;s rules are left alone.
            </p>
            <ul className="mt-10 space-y-3">
              {CHANGES.map((c) => (
                <li key={c.what} className="glass-dark rounded-2xl p-5">
                  <p className="text-lg font-medium">{c.what}</p>
                  <p className="mt-1 text-white/70">{c.why}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:pt-2">
            <p className="eyebrow text-mint">New in {WINDOWS.version}</p>
            <h2 className="mt-5 text-3xl font-semibold leading-tight md:text-5xl">
              What came with this build.
            </h2>
            <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {NEW.map((n) => (
                <li key={n} className="flex gap-4 py-5 text-lg leading-relaxed text-white/85">
                  <span className="mt-2.5 size-2 shrink-0 rounded-full bg-mint" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#dff1f1]">
        <div className="container-q grid gap-12 py-24 md:py-32 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
              Questions
            </h2>
            <Link
              to="/products/nirata"
              className="mt-8 inline-flex items-center gap-2 font-medium text-ocean underline-offset-8 hover:underline"
            >
              See how Nirata works <ArrowRight className="size-4" />
            </Link>
          </div>
          <FAQ items={FAQS} />
        </div>
      </section>
    </>
  );
}
