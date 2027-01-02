import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { AppWindow } from "@/components/site/AppImage";
import { Button } from "@/components/ui/button";
import { LINUX_TARGETS, WINDOWS } from "@/lib/nirata-offer";
import { SUPPORT_EMAIL, pageMeta, nirataCrumbs } from "@/lib/seo";

export const Route = createFileRoute("/download")({
  head: () =>
    pageMeta(
      "Download Nirata for Windows 10 and 11",
      "Get Nirata, the focus app from Quietora Labs, for 64-bit Windows 10 and 11. A Linux version for Ubuntu, Debian, Fedora, Arch and others is on the way.",
      { brand: "nirata", data: [nirataCrumbs(["Download", "/download"])] },
    ),
  component: Download,
});

const NEW = [
  "Cups, medals, stars and shields on your You page, for the hours you focus.",
  "A bell at the top right for new versions and notes from us. It keeps quiet while you focus.",
  "You can change your password without signing out.",
  "Blocklists now say what is blocked right now, not only what you set.",
  "twitter.com and x.com are one site at last.",
];

export function Download() {
  const ready = WINDOWS.url !== "";
  const getIt = ready ? (
    <a href={WINDOWS.url} download>
      <ArrowDown /> Download for Windows
    </a>
  ) : (
    <Link to="/waitlist">Get the Windows build</Link>
  );

  return (
    <>
      {/* The opening: words on the left, the real app spilling off the right edge. */}
      <section className="relative overflow-hidden">
        <div className="container-q grid gap-12 pb-10 pt-16 md:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0">
          <div className="lg:pr-10 lg:pt-10">
            <p className="text-lg text-muted-foreground">Nirata for Windows</p>
            <h1 className="mt-3 text-[3.4rem] font-semibold leading-[0.92] tracking-[-0.045em] text-navy md:text-[clamp(5rem,8.5vw,8.5rem)]">
              Get&nbsp;it.
            </h1>
            <p className="mt-8 max-w-sm text-xl leading-relaxed text-navy/85">
              This is the build we&apos;re testing now. It does everything on the home page, and it
              still has rough edges.
            </p>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted-foreground">
              If something breaks, write to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-ocean underline underline-offset-4"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              and tell us what happened.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg">
                {getIt}
              </Button>
              <a href="#linux" className="text-navy underline-offset-8 hover:underline">
                On Linux?
              </a>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              64-bit Windows 10 or 11.{" "}
              {ready
                ? "Always the newest build."
                : "The first builds go to people on the waiting list."}
            </p>
          </div>
          <div className="relative lg:-mr-[12vw] lg:mt-0">
            <AppWindow
              name="exam"
              eager
              sizes="(min-width: 1024px) 70vw, 100vw"
              alt="The focus page in Nirata with the Exam profile, a goal typed in and Strict on"
            />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              The focus page, as it looks in this build. Picture taken with made-up use.
            </p>
          </div>
        </div>
      </section>

      {/* Setup, told as five short paragraphs down an off-centre column. */}
      <section className="container-q grid gap-12 pb-24 pt-24 md:pt-36 lg:grid-cols-12">
        <h2 className="text-4xl font-semibold leading-[1.02] text-navy md:text-6xl lg:col-span-4 lg:col-start-1">
          Putting it on.
        </h2>
        <ol className="space-y-9 text-lg leading-relaxed text-navy/85 lg:col-span-6 lg:col-start-6">
          <li>
            <span className="font-semibold text-navy">Open the setup file.</span> Windows will say
            the publisher is unknown, because we don&apos;t have a signing certificate yet. Choose
            More info, then Run anyway.
          </li>
          <li>
            <span className="font-semibold text-navy">Say yes to administrator access, once.</span>{" "}
            A small helper service needs it to write the blocking rules. The app itself runs as you.
          </li>
          <li>
            <span className="font-semibold text-navy">Leave the two boxes or tick them.</span> Start
            with Windows, and a desktop shortcut. Both are off unless you want them.
          </li>
          <li>
            <span className="font-semibold text-navy">Sign in, and pick Student or Parent.</span>{" "}
            Google or an email address. After the first sign-in it works without internet.
          </li>
          <li>
            <span className="font-semibold text-navy">Add the browser extension.</span> It&apos;s
            under Settings, Browsers, and it&apos;s what lets you hide Shorts but keep the lecture.
          </li>
        </ol>
        <aside className="text-sm leading-relaxed text-muted-foreground lg:col-span-2 lg:col-start-11 lg:pt-2">
          You need 64-bit Windows 10 or 11 and .NET Framework 4.8, which Windows 10 has had since
          version 1903.
        </aside>
      </section>

      {/* What it touches. A picture first, the honest list beside it, pushed right. */}
      <section className="bg-mist">
        <div className="container-q grid gap-12 py-24 md:py-32 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <AppWindow
              name="protect"
              alt="The protection page in Nirata, showing that each part of the blocking works"
            />
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-16">
            <h2 className="text-3xl font-semibold leading-tight text-navy md:text-4xl">
              What it changes on your laptop
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              It adds a marked section to the hosts file, blocking rules to Chrome, Edge, Brave and
              Vivaldi, the small helper service, and the pieces our browser extension needs to talk
              to the app. Your own hosts entries and your company&apos;s rules stay as they are.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Quit Nirata, or choose Restore access in the Start menu, and every block comes off.
              The Protection page shows you each part working.
            </p>
          </div>
        </div>
      </section>

      {/* Linux gets its own dark band, short and plain. */}
      <section id="linux" className="scroll-mt-16 bg-navy text-white">
        <div className="container-q grid gap-10 py-24 md:py-32 lg:grid-cols-12">
          <h2 className="text-[2.8rem] font-semibold leading-[0.95] md:text-[clamp(4rem,7vw,6.5rem)] lg:col-span-6">
            Linux is next.
          </h2>
          <div className="lg:col-span-5 lg:col-start-8 lg:pt-4">
            <p className="text-xl leading-relaxed text-white/85">
              We&apos;re building it now. Blocking works differently on every system, so it takes a
              while to get right.
            </p>
            <p className="mt-8 text-white/60">It&apos;s planned for</p>
            <ul className="mt-2 text-lg">
              {LINUX_TARGETS.map((t) => (
                <li
                  key={t.format}
                  className="flex justify-between gap-6 border-b border-white/15 py-3"
                >
                  <span className="text-white/90">{t.name}</span>
                  <span className="text-mint">{t.format}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" variant="mint" className="mt-10">
              <Link to="/waitlist">Write to me when it&apos;s ready</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* The small print people actually ask about, as notes in two loose columns. */}
      <section className="container-q grid gap-16 py-24 md:py-32 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-muted-foreground">Recently added</p>
          <ul className="mt-5 space-y-4 text-lg leading-relaxed text-navy/85">
            {NEW.map((n) => (
              <li key={n} className="border-l-2 border-mint pl-4">
                {n}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-8 text-lg leading-relaxed text-muted-foreground lg:col-span-6 lg:col-start-7 lg:pt-10">
          <p>
            <span className="font-semibold text-navy">Updating</span> is running the newer setup. It
            closes Nirata first and keeps your blocks, history and sign-in. The app tells you when
            one is out.
          </p>
          <p>
            <span className="font-semibold text-navy">Removing it</span> is Windows Settings, Apps,
            Nirata. Your history stays unless you tick the box to delete it. With tamper protection
            on, or in parent mode, it asks for the code from the authenticator app that holds the
            lock.
          </p>
          <p>
            <span className="font-semibold text-navy">To check the file is ours,</span> run
            Get-FileHash on it in PowerShell and compare the result with the{" "}
            <a
              href="/downloads/Nirata-0.35.1-SHA256.txt"
              className="text-ocean underline underline-offset-4"
            >
              SHA-256 of this build
            </a>
            .
          </p>
          <Link
            to="/products/nirata"
            className="inline-flex items-center gap-2 font-medium text-ocean underline-offset-8 hover:underline"
          >
            Everything Nirata does <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
