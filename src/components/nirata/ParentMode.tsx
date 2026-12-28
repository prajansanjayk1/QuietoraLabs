import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const FEATURES = [
  {
    t: "Linked in a minute",
    d: "Choose parent mode when you set Nirata up on the laptop. Scan the QR code it shows with the parent app, and the two are joined.",
  },
  {
    t: "Limits that hold",
    d: "Set how long the laptop can be used each day, and how long each app. Changes reach the laptop within seconds.",
  },
  {
    t: "Asking instead of arguing",
    d: "When a blocked app is needed for homework, your child asks from the laptop. You get the request on your phone and answer it there.",
  },
  {
    t: "A week at a glance",
    d: "Every week you get a short report: time on the laptop, focused time, and the apps that took the most of it.",
  },
] as const;

const WEEK = [62, 48, 80, 55, 92, 30, 40];

/** A drawing of the parent app, made from the site's own colours. */
function Phone() {
  return (
    <div className="relative mx-auto w-[min(19rem,80vw)]" aria-hidden>
      <div className="absolute -inset-10 rounded-full bg-ocean/30 blur-3xl" />
      <div className="relative rounded-[2.6rem] border border-white/15 bg-[#07131f] p-3 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)]">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/15" />
        <div className="space-y-3 rounded-[2rem] bg-[#0b1d33] p-4 text-white">
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>Laptop at home</span>
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-mint" /> Online
            </span>
          </div>
          <div className="glass-dark rounded-2xl p-4">
            <p className="text-xs text-white/60">Today</p>
            <p className="mt-1 font-[Unbounded] text-3xl font-medium">2:10</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[72%] rounded-full bg-mint" />
            </div>
            <p className="mt-2 text-xs text-white/60">of a 3 hour limit</p>
          </div>
          <div className="glass-dark rounded-2xl p-4">
            <p className="text-xs text-mint">Request</p>
            <p className="mt-1 text-sm leading-snug">
              Wants to open a game for 30 minutes. Homework is marked done.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <span className="rounded-full bg-mint py-1.5 text-center font-semibold text-navy">
                Allow
              </span>
              <span className="rounded-full border border-white/20 py-1.5 text-center">
                Not now
              </span>
            </div>
          </div>
          <div className="glass-dark rounded-2xl p-4">
            <p className="text-xs text-white/60">This week</p>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {WEEK.map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t bg-ocean"
                  style={{ height: `${h}%`, opacity: i === 4 ? 1 : 0.65 }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[0.65rem] text-white/45">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i} className="flex-1 text-center">
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ParentMode() {
  return (
    <section id="parents" className="relative scroll-mt-16 overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
      <div className="container-q relative grid gap-16 py-24 md:py-36 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-20">
        <div>
          <p className="eyebrow text-mint">Parent mode</p>
          <h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.02] md:text-7xl">
            Their laptop. Your phone. One calm set of rules.
          </h2>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 md:text-xl">
            Nirata can be set up for a child, with the rules kept by a parent. The laptop stays
            locked to those rules, and only the parent can change them or take Nirata off.
          </p>
          <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <div key={f.t} className="border-t border-white/15 pt-5">
                <dt className="flex items-baseline gap-3 text-xl font-semibold">
                  <span className="font-mono text-sm text-mint">0{i + 1}</span>
                  {f.t}
                </dt>
                <dd className="mt-2 leading-relaxed text-white/75">{f.d}</dd>
              </div>
            ))}
          </dl>
          <Link
            to="/products/nirata"
            hash="pricing"
            className="mt-12 inline-flex items-center gap-2 font-medium text-mint underline-offset-8 hover:underline"
          >
            ₹499 a year, first 7 days free <ArrowRight className="size-4" />
          </Link>
        </div>
        <Phone />
      </div>
    </section>
  );
}
