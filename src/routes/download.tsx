import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { FAQ } from "@/components/nirata/FAQ";
import { Button } from "@/components/ui/button";
import { LINUX_TARGETS, WINDOWS } from "@/lib/nirata-offer";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/download")({
  head: () =>
    pageMeta(
      "Download Nirata for Windows and Linux",
      "Get Nirata, the focus app from Quietora Labs, for 64-bit Windows 10 and 11. A Linux version for Ubuntu, Debian, Fedora, Arch and others is on the way.",
    ),
  component: Download,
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

const STEPS: ReactNode[] = [
  <>
    Open <span className="font-mono text-[0.95em] text-navy">{WINDOWS.file}</span>. This development
    build isn&apos;t signed yet, so Windows says the publisher is unknown. Choose More info, then
    Run anyway.
  </>,
  "Allow administrator permission. Setup needs it once. After that the app runs with ordinary rights, and a small Windows service writes the blocking rules.",
  "Choose whether Nirata starts with Windows and whether you want a desktop shortcut. Both stay off unless you tick them.",
  "Sign in with Google or an email address, and pick Student or Parent.",
  "Add the browser extension from Settings, Browsers, so you can block parts of sites too.",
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
    a: "Windows Settings, Apps, Nirata. On a laptop in parent mode, or with tamper protection on, removing it needs the code from the authenticator app that holds the lock.",
  },
  {
    q: "When is the Linux version coming?",
    a: "It is being built now. Join the waiting list and choose Linux, and we will write to you when the first build is ready.",
  },
];

export function Download() {
  const [linux, setLinux] = useState(false);
  useEffect(() => {
    setLinux(/linux/i.test(navigator.userAgent) && !/android/i.test(navigator.userAgent));
  }, []);
  const ready = WINDOWS.url !== "";

  return (
    <>
      <section className="relative mx-2 overflow-hidden rounded-[2rem] bg-[#07131f] text-white md:mx-4 md:rounded-[2.5rem]">
        <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-30" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-18rem] size-[46rem] -translate-x-1/2 rounded-full bg-ocean/35 blur-[120px]"
        />
        <div className="container-q relative pb-20 pt-20 md:pb-28 md:pt-28">
          <p className="eyebrow text-mint">Download</p>
          <h1 className="mt-5 max-w-4xl text-[2.8rem] font-semibold leading-[1] md:text-[clamp(4.5rem,8vw,7.5rem)]">
            Get Nirata on your computer.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 md:text-xl">
            Windows today, Linux soon. One download for both plans: you pick Student or Parent the
            first time it opens.
          </p>

          <div className="mt-14 grid gap-5 lg:grid-cols-2">
            <article
              className={cn(
                "glass-dark flex flex-col rounded-3xl p-7 md:p-9",
                !linux && "ring-1 ring-mint/60",
              )}
            >
              <div className="flex items-center justify-between">
                <WindowsLogo className="size-10 text-mint" />
                <span className="rounded-full bg-mint/15 px-3 py-1 font-mono text-xs text-mint">
                  Version {WINDOWS.version}
                </span>
              </div>
              <h2 className="mt-8 text-3xl font-semibold md:text-4xl">Windows</h2>
              <p className="mt-2 text-white/75">64-bit Windows 10 and 11</p>
              <div className="mt-auto pt-10">
                {ready ? (
                  <Button asChild size="lg" variant="mint" className="w-full">
                    <a href={WINDOWS.url} download>
                      <ArrowDown /> Download for Windows
                    </a>
                  </Button>
                ) : (
                  <Button asChild size="lg" variant="mint" className="w-full">
                    <Link to="/waitlist">Join the waiting list for the build</Link>
                  </Button>
                )}
                <p className="mt-3 text-sm text-white/60">
                  {ready
                    ? `${WINDOWS.file}, a development build.`
                    : "The first builds go to people on the waiting list."}
                </p>
              </div>
            </article>

            <article
              className={cn(
                "glass-dark flex flex-col rounded-3xl p-7 md:p-9",
                linux && "ring-1 ring-mint/60",
              )}
            >
              <div className="flex items-center justify-between">
                <PenguinLogo className="size-10 text-white" />
                <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-white/75">
                  Coming soon
                </span>
              </div>
              <h2 className="mt-8 text-3xl font-semibold md:text-4xl">Linux</h2>
              <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {LINUX_TARGETS.map((t) => (
                  <li key={t.format} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="text-white/85">{t.name}</span>
                    <span className="font-mono text-sm text-mint">{t.format}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Button asChild size="lg" variant="outline-light" className="w-full">
                  <Link to="/waitlist">Tell me when it&apos;s ready</Link>
                </Button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="container-q grid gap-14 py-24 md:py-32 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <div>
          <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-6xl">
            Installing on Windows
          </h2>
          <h3 className="mt-12 text-xl font-semibold text-navy">What you need</h3>
          <ul className="mt-3 text-lg text-muted-foreground">
            {WINDOWS.needs.map((n) => (
              <li key={n} className="border-t border-navy/15 py-3">
                {n}
              </li>
            ))}
          </ul>
        </div>
        <ol className="space-y-0">
          {STEPS.map((s, i) => (
            <li
              key={i}
              className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-navy/15 py-7 last:border-b"
            >
              <span className="font-display text-4xl font-semibold leading-none tracking-tight text-ocean">
                {i + 1}
              </span>
              <p className="text-lg leading-relaxed text-navy/85">{s}</p>
            </li>
          ))}
        </ol>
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
