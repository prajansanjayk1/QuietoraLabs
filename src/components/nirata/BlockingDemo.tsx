import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { NirataMark } from "./NirataMark";

const PARTS = [
  { id: "shorts", name: "Short clips", note: "The row that never ends." },
  { id: "suggestions", name: "Suggestions", note: "Whatever comes after the lecture." },
  { id: "comments", name: "Comments", note: "Someone is wrong in there. Leave them." },
  { id: "site", name: "The whole site", note: "For the evenings when even the lecture is a trap." },
] as const;

type Part = (typeof PARTS)[number]["id"];

const CLIPS = [
  ["Cat vs. pressure cooker", "#e0563f", "#f6b04c"],
  ["Only Maggi for 30 days", "#f2b632", "#d9662b"],
  ["He did WHAT in the last over", "#2f7d4f", "#9ccf62"],
  ["Satisfying soap, part 94", "#8a5bd0", "#f08fb8"],
] as const;

const NEXT = [
  ["Ranking every hostel mess", "2.1M views", "#c8553d", "#f3c06b"],
  ["Desk setup under ₹2,000", "840K views", "#31577a", "#8fc7c9"],
  ["Why your phone is slow (shocking)", "5.6M views", "#7a2f5f", "#ee8f7c"],
  ["10 minute nap that lasted 3 hours", "1.3M views", "#27496d", "#c4d7ed"],
] as const;

function Thumb({ from, to, className }: { from: string; to: string; className: string }) {
  return (
    <span
      className={cn("relative block overflow-hidden rounded-md", className)}
      style={{ background: from }}
    >
      <span
        className="absolute -bottom-1/4 left-1/2 aspect-square h-3/4 -translate-x-1/2 rounded-full"
        style={{ background: to }}
      />
    </span>
  );
}

/** Folds what is inside away, and leaves no gap. */
function Fold({
  shut,
  children,
  className,
}: {
  shut: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      inert={shut}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-500 ease-out",
        shut ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** A made-up video site that loses its distracting parts, as the real ones do under Nirata. */
export function BlockingDemo() {
  const [shut, setShut] = useState<Record<Part, boolean>>({
    shorts: false,
    suggestions: false,
    comments: false,
    site: false,
  });
  const touched = useRef(false);
  const page = useRef<HTMLDivElement>(null);

  // It shows itself once: clips go, then suggestions. A visitor who takes over is left alone.
  useEffect(() => {
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        (["shorts", "suggestions"] as const).forEach((part, i) =>
          timers.push(
            window.setTimeout(
              () => !touched.current && setShut((s) => ({ ...s, [part]: true })),
              1100 + i * 1100,
            ),
          ),
        );
      },
      { threshold: 0.6 },
    );
    io.observe(page.current!);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <section className="container-q py-28 md:py-40">
      <h2 className="max-w-4xl text-4xl font-semibold leading-[1.02] text-navy md:text-7xl">
        Close the whole site, or only the bad half of it.
      </h2>
      <div className="mt-12 grid gap-12 md:mt-20 lg:grid-cols-[5fr_8fr] lg:items-start lg:gap-16">
        <div>
          <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
            You need the lecture. You don&apos;t need what is wrapped around it. Try the switches.
          </p>
          <ul className="mt-8 border-t border-navy/20">
            {PARTS.map((part) => (
              <li key={part.id} className="border-b border-navy/20">
                <button
                  type="button"
                  role="switch"
                  aria-checked={shut[part.id]}
                  aria-label={`Block: ${part.name}`}
                  onClick={() => {
                    touched.current = true;
                    setShut((s) => ({ ...s, [part.id]: !s[part.id] }));
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 py-4 text-left"
                >
                  <span>
                    <span className="block font-display text-xl font-semibold tracking-tight text-navy">
                      {part.name}
                    </span>
                    <span className="text-muted-foreground">{part.note}</span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300",
                      shut[part.id] ? "bg-ocean" : "bg-navy/25",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute left-1 top-1 size-6 rounded-full bg-white shadow-sm transition-transform duration-300",
                        shut[part.id] && "translate-x-6",
                      )}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div
            ref={page}
            className="relative overflow-hidden rounded-xl bg-white text-[#20262b] shadow-[0_0_0_1px_rgb(12_36_65/0.12),0_40px_90px_-40px_rgb(12_36_65/0.5)]"
          >
            <div className="flex items-center gap-2 bg-[#e9eef2] px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-navy/20" />
              <span className="size-2.5 rounded-full bg-navy/20" />
              <span className="size-2.5 rounded-full bg-navy/20" />
              <span className="ml-3 flex-1 rounded-md bg-white px-3 py-1 text-sm text-black/55">
                a video site
              </span>
            </div>
            <div className="flex h-[30rem] p-4 md:h-[35rem] md:p-6">
              <div className="min-w-0 flex-1">
                <svg viewBox="0 0 640 360" className="block w-full rounded-lg" aria-hidden>
                  <rect width="640" height="360" fill="#21473d" />
                  <g fill="none" stroke="#e9f3ec" strokeLinecap="round" strokeWidth="3">
                    <path d="M78 48V262H330" />
                    <path d="M118 84C158 122 206 142 262 150" stroke="#ffd98a" />
                    <path d="M262 150C276 188 292 212 312 230" />
                    <path d="M312 230C236 222 186 204 154 178" stroke="#8fd8ea" />
                    <path d="M154 178C140 148 128 116 118 84" />
                  </g>
                  <g
                    fill="#e9f3ec"
                    fontFamily="'Hanken Grotesk',sans-serif"
                    fontSize="22"
                    fontStyle="italic"
                  >
                    <text x="52" y="60">
                      P
                    </text>
                    <text x="322" y="288">
                      V
                    </text>
                    <text x="194" y="116" fill="#ffd98a">
                      T₁
                    </text>
                    <text x="206" y="240" fill="#8fd8ea">
                      T₂
                    </text>
                    <text x="376" y="118" fontSize="34">
                      η = 1 − T₂ / T₁
                    </text>
                  </g>
                  <path d="M478 360C478 282 494 250 536 250S598 284 598 360Z" fill="#d9774f" />
                  <circle cx="536" cy="206" r="33" fill="#8a5a3c" />
                  <path
                    d="M503 203c0-26 14-42 34-42s34 14 33 40c-18 2-50-3-54-14-2 8-6 13-13 16Z"
                    fill="#241a17"
                  />
                  <path
                    d="M496 292 420 220"
                    stroke="#d9774f"
                    strokeWidth="19"
                    strokeLinecap="round"
                  />
                  <circle cx="417" cy="217" r="10" fill="#8a5a3c" />
                  <rect y="352" width="640" height="8" fill="#fff" opacity=".25" />
                  <rect y="352" width="238" height="8" fill="#56d8c2" />
                </svg>
                <p className="mt-4 text-lg font-semibold leading-snug md:text-xl">
                  Thermodynamics 6: the Carnot cycle
                </p>
                <p className="text-sm text-black/60">48 minutes</p>

                <Fold shut={shut.shorts}>
                  <div className="pt-4">
                    <p className="text-sm font-semibold">Short clips</p>
                    <div className="mt-2 grid grid-cols-4 gap-2 md:gap-3">
                      {CLIPS.map(([title, from, to]) => (
                        <div key={title}>
                          <Thumb from={from} to={to} className="aspect-[4/5]" />
                          <p className="mt-1 line-clamp-2 text-xs leading-tight">{title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Fold>
                <Fold shut={shut.comments}>
                  <div className="space-y-3 pt-5 text-sm">
                    <p className="font-semibold">Comments</p>
                    {[
                      ["first", "#c8553d"],
                      ["who else is here the night before the exam", "#31577a"],
                      ["at 12:40 he is wrong and I can prove it", "#7a2f5f"],
                    ].map(([text, color]) => (
                      <p key={text} className="flex items-center gap-3">
                        <span
                          className="size-7 shrink-0 rounded-full"
                          style={{ background: color }}
                        />
                        {text}
                      </p>
                    ))}
                  </div>
                </Fold>
              </div>
              <div
                inert={shut.suggestions}
                className={cn(
                  "shrink-0 overflow-hidden transition-[width,opacity,margin] duration-500 ease-out",
                  shut.suggestions ? "ml-0 w-0 opacity-0" : "ml-4 w-[28%] opacity-100 md:ml-6",
                )}
              >
                <div className="w-[22vw] space-y-4 lg:w-[11rem]">
                  {NEXT.map(([title, views, from, to]) => (
                    <div key={title}>
                      <Thumb from={from} to={to} className="aspect-video" />
                      <p className="mt-1.5 text-xs font-medium leading-tight md:text-sm">{title}</p>
                      <p className="text-xs text-black/60">{views}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div
              inert={!shut.site}
              className={cn(
                "absolute inset-x-0 bottom-0 top-[3.1rem] grid content-center justify-items-center gap-3 bg-[#f7f9f6] px-6 text-center transition-[opacity,transform] duration-500 ease-out",
                shut.site ? "opacity-100" : "pointer-events-none translate-y-8 opacity-0",
              )}
            >
              <NirataMark className="w-28" />
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#18211c] md:text-4xl">
                This site is blocked
              </p>
              <p className="text-[#55615a]">Blocked during focus.</p>
            </div>
          </div>
          <figcaption className="mt-4 text-sm text-muted-foreground">
            A drawing of a video site. In the app this works on YouTube, Instagram, X, Reddit and
            LinkedIn, and hiding parts of a site needs our browser extension.
          </figcaption>
        </figure>
      </div>

      <dl className="mt-20 grid gap-x-16 gap-y-10 md:mt-28 md:grid-cols-3">
        {[
          ["When you choose", "During a session, always, or once a daily limit runs out."],
          [
            "Games and programs too",
            "Nirata lists what is installed on your computer. You tick the ones to keep shut.",
          ],
          ["Or the other way round", "Name the sites you need for the exam. Nothing else opens."],
        ].map(([t, d]) => (
          <div key={t}>
            <dt className="font-display text-2xl font-semibold tracking-tight text-navy">{t}</dt>
            <dd className="mt-3 text-lg leading-relaxed text-muted-foreground">{d}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
