import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { NirataMark } from "../NirataMark";
import { hasGraphicsChip, noteSlowDevice, wantsLessMotion } from "./device";
import type { RunningWorld } from "./engine";
import { drawOrb } from "./orb";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

const MINUTES = 50;
/** The round ends here. What follows is the break. */
const ROUND_ENDS = 0.84;
/** The blocked page is up between these. */
const BLOCKED = [0.4, 0.6] as const;
const FRAMES = 60;

const BEATS = [
  {
    from: 0,
    to: 0.17,
    title: "Fifty minutes. One whole day.",
    text: "Start a session and the sun comes up. When it has set, your time is up.",
  },
  {
    from: 0.2,
    to: 0.37,
    title: "Say what it's for.",
    text: "One line, before you begin. It stays under the clock until you finish.",
  },
  {
    from: 0.4,
    to: 0.6,
    title: "Your hand opens YouTube by itself.",
    text: "Everyone's does. You get this instead, with what you were working on and how long is left. Most nights that is enough.",
  },
  {
    from: 0.64,
    to: 0.81,
    title: "Look up, and you know.",
    text: "You don't have to read the clock. The light tells you how much of it is gone.",
  },
  {
    from: 0.84,
    to: 1.1,
    title: "Then a real break.",
    text: "Ten minutes, and the sites you closed open again. The next round starts when the break ends.",
  },
] as const;

const frameName = (i: number) => `/assets/world/day/${String(i).padStart(2, "0")}.webp`;

/** The day as pictures, nearest one first, for browsers without a graphics chip. */
function pictureDay(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d", { alpha: false })!;
  const pictures: (HTMLImageElement | undefined)[] = [];
  let shown = "";
  let closed = false;
  // Every 16th first, then the ones between, so any place in the day has something close early on.
  const order = [16, 8, 4, 2, 1].flatMap((step) =>
    Array.from({ length: Math.floor(FRAMES / step) + 1 }, (_, i) => i * step),
  );
  const queue = [...new Set(order)];
  const next = () => {
    const i = queue.shift();
    if (closed || i === undefined) return;
    const image = new Image();
    image.src = frameName(i);
    image
      .decode()
      .then(() => {
        pictures[i] = image;
        shown = "";
      })
      .catch(() => undefined)
      .finally(next);
  };
  for (let i = 0; i < 4; i++) next();
  return {
    /** Two pictures are mixed only while the day is moving. At rest there is one, and one sun. */
    draw(p: number, moving: boolean) {
      const at = p * FRAMES;
      let best = -1;
      for (let i = 0; i <= FRAMES; i++)
        if (pictures[i] && (best < 0 || Math.abs(i - at) < Math.abs(best - at))) best = i;
      if (best < 0) return false;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      const mix = moving && Math.abs(at - best) < 1 ? Math.round(Math.abs(at - best) * 8) / 8 : 0;
      const key = `${best}|${mix}|${w}|${h}`;
      if (key === shown) return true;
      shown = key;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const put = (image: HTMLImageElement, alpha: number) => {
        const k = Math.max(w / image.naturalWidth, h / image.naturalHeight);
        const iw = image.naturalWidth * k;
        const ih = image.naturalHeight * k;
        c.globalAlpha = alpha;
        c.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
      };
      put(pictures[best]!, 1);
      const beside = pictures[best + Math.sign(at - best)];
      if (mix && beside) put(beside, mix);
      return true;
    },
    end() {
      closed = true;
    },
  };
}

function Clock({ digits }: { digits: React.RefObject<(HTMLSpanElement | null)[]> }) {
  return (
    <span className="flex justify-center font-[Unbounded] text-[length:calc(var(--orb)*0.145)] font-medium leading-none">
      {["5", "0", ":", "0", "0"].map((d, i) => (
        <span
          key={i}
          ref={(el) => {
            digits.current[i] = el;
          }}
          className={cn("text-center", i === 2 ? "w-[0.42em]" : "w-[0.86em]")}
        >
          {d}
        </span>
      ))}
    </span>
  );
}

/**
 * One session of Nirata, played by scrolling: morning to evening in the app's mountain world, with
 * the app's own clock. The words are ordinary text and are all in the page from the start.
 */
export function Session() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const pictures = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const blocked = useRef<HTMLDivElement>(null);
  const purpose = useRef<HTMLParagraphElement>(null);
  const round = useRef<HTMLParagraphElement>(null);
  const digits = useRef<(HTMLSpanElement | null)[]>([]);
  const left = useRef<HTMLSpanElement>(null);
  const beats = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = section.current!;
    const calm = wantsLessMotion();
    let world: RunningWorld | undefined;
    let day: ReturnType<typeof pictureDay> | undefined;
    let closed = false;
    let near = false;
    let frame = 0;
    let last = 0;
    let glassAt = 0;
    let p = -1;
    let opened = -1;
    const written = new Map<Element, string>();

    const put = (el: HTMLElement | null | undefined, opacity: number, transform = "") => {
      if (!el) return;
      const key = `${opacity.toFixed(3)}${transform}`;
      if (written.get(el) === key) return;
      written.set(el, key);
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = transform;
      el.style.visibility = opacity < 0.004 ? "hidden" : "visible";
    };
    const write = (el: HTMLElement | null | undefined, text: string) => {
      if (el && el.textContent !== text) el.textContent = text;
    };

    const toPictures = () => {
      if (closed || day) return;
      world?.end();
      world = undefined;
      surface.current!.style.opacity = "0";
      day = pictureDay(pictures.current!);
    };
    const start = () => {
      if (calm || !hasGraphicsChip()) return toPictures();
      import("./engine").then(({ runWorld }) => {
        if (closed) return;
        world = runWorld(surface.current!, {
          id: "mountain",
          progress: () => clamp01(Math.max(p, 0) / ROUND_ENDS),
          onReady: () => {
            surface.current!.style.opacity = "1";
          },
          onSlow: () => {
            noteSlowDevice();
            toPictures();
          },
        });
        if (!world) return toPictures();
        world.setRunning(near);
      }, toPictures);
    };

    const show = (time: number, dt: number) => {
      const box = root.getBoundingClientRect();
      const tall = window.innerHeight;
      const target = clamp01(-box.top / Math.max(1, box.height - tall));
      p = p < 0 || calm ? target : p + (target - p) * (1 - Math.exp(-9 * dt));
      if (Math.abs(target - p) < 0.0002) p = target;

      // The scene opens to the full window as it arrives.
      const open = calm ? 1 : ease(clamp01(1 - box.top / tall));
      if (open !== opened) {
        opened = open;
        scene.current!.style.transform =
          open === 1 ? "" : `scale(${(0.84 + 0.16 * open).toFixed(4)})`;
        scene.current!.style.borderRadius = open === 1 ? "" : `${((1 - open) * 36).toFixed(1)}px`;
      }

      const done = p >= ROUND_ENDS;
      const k = clamp01(p / ROUND_ENDS);
      const seconds = done
        ? Math.ceil(600 * (1 - 0.12 * clamp01((p - ROUND_ENDS) / (1 - ROUND_ENDS))))
        : Math.ceil(MINUTES * 60 * (1 - k));
      const time5 =
        String(Math.floor(seconds / 60)).padStart(2, "0") +
        ":" +
        String(seconds % 60).padStart(2, "0");
      digits.current.forEach((d, i) => write(d, time5[i]!));
      write(left.current, time5);
      write(round.current, done ? "Break" : "Focus, round 1 of 3");

      BEATS.forEach((b, i) => {
        const inAt = i ? clamp01((p - b.from) / 0.03) : 1;
        const outAt = 1 - clamp01((p - b.to + 0.03) / 0.03);
        const y = calm ? 0 : (1 - ease(inAt)) * 28 - (1 - ease(outAt)) * 20;
        put(beats.current[i], ease(Math.min(inAt, outAt)), `translate3d(0,${y.toFixed(1)}px,0)`);
      });
      const up = ease(
        Math.min(clamp01((p - BLOCKED[0]) / 0.045), 1 - clamp01((p - BLOCKED[1] + 0.045) / 0.045)),
      );
      put(
        blocked.current,
        up,
        calm
          ? ""
          : `translate3d(0,${((1 - up) * 90).toFixed(1)}px,0) scale(${(0.94 + 0.06 * up).toFixed(4)})`,
      );
      put(orb.current, 1 - up, calm ? "" : `scale(${(1 - 0.12 * up).toFixed(4)})`);
      put(purpose.current, done ? 0 : ease(clamp01((p - 0.21) / 0.04)));

      if (up < 1 && glass.current && time - glassAt > (day ? 60 : 32)) {
        glassAt = time;
        drawOrb(
          glass.current,
          done ? clamp01((p - ROUND_ENDS) / (1 - ROUND_ENDS)) * 0.12 : k,
          calm ? 2 : time / 1000,
          done ? "#7dd3fc" : "#ffd9a0",
        );
      }
      if (day?.draw(k, Math.abs(target - p) > 0.0006)) pictures.current!.style.opacity = "1";
    };

    const tick = (time: number) => {
      if (closed || !near) return;
      frame = requestAnimationFrame(tick);
      show(time, Math.min((time - last) / 1000, 0.05));
      last = time;
    };
    const ahead = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        ahead.disconnect();
        start();
      },
      { rootMargin: "80% 0px" },
    );
    const io = new IntersectionObserver(([e]) => {
      near = !!e?.isIntersecting;
      world?.setRunning(near);
      cancelAnimationFrame(frame);
      last = performance.now();
      if (near) frame = requestAnimationFrame(tick);
    });
    ahead.observe(root);
    io.observe(root);
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      ahead.disconnect();
      io.disconnect();
      world?.end();
      day?.end();
    };
  }, []);

  const fill = "absolute inset-0 h-full w-full object-cover";
  return (
    <section ref={section} className="relative h-[560svh] bg-background" aria-label="One session">
      <div
        ref={stage}
        className="sticky top-0 h-svh overflow-hidden text-white [--orb:min(76vw,44svh)] md:[--orb:min(40vw,56svh)] short:[--orb:42svh]"
      >
        <div ref={scene} className="absolute inset-0 overflow-hidden bg-[#3a3a55]">
          <img
            src={frameName(0)}
            alt="Mountains before sunrise, with a lake in front"
            width={1920}
            height={1080}
            loading="lazy"
            decoding="async"
            className={fill}
          />
          <canvas ref={pictures} aria-hidden className={cn(fill, "opacity-0")} />
          <canvas
            ref={surface}
            aria-hidden
            className={cn(fill, "opacity-0 transition-opacity duration-700")}
          />
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#06110f] via-[#06110f]/60 to-transparent" />
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 top-[calc(4rem+1.5svh)] flex justify-center md:top-[calc(4rem+2svh)]"
        >
          <div ref={orb} className="relative size-[var(--orb)]">
            <canvas ref={glass} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 grid content-center justify-items-center text-center">
              <p ref={round} className="mb-[0.7em] text-[length:calc(var(--orb)*0.044)]">
                Focus, round 1 of 3
              </p>
              <Clock digits={digits} />
              <p
                ref={purpose}
                className="mt-[0.9em] text-[length:calc(var(--orb)*0.042)] text-white/85 opacity-0"
              >
                Thermodynamics, chapter 6
              </p>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 top-[calc(4rem+1.5svh)] flex justify-center px-4 md:top-[calc(4rem+2svh)]"
        >
          <div
            ref={blocked}
            className="invisible flex h-[var(--orb)] w-[min(92vw,calc(var(--orb)*1.75))] flex-col overflow-hidden rounded-xl bg-[#f7f9f6] text-[#18211c] opacity-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
          >
            <div className="flex items-center gap-2 border-b border-black/10 bg-[#e6ebe7] px-3 py-2">
              <span className="size-2.5 rounded-full bg-black/15" />
              <span className="size-2.5 rounded-full bg-black/15" />
              <span className="size-2.5 rounded-full bg-black/15" />
              <span className="ml-2 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-black/60">
                youtube.com
              </span>
            </div>
            <div className="grid flex-1 content-center justify-items-center gap-[calc(var(--orb)*0.022)] px-4 text-center">
              <NirataMark className="w-[calc(var(--orb)*0.19)] short:hidden" />
              <p className="text-[length:calc(var(--orb)*0.078)] font-bold leading-none tracking-tight">
                youtube.com is blocked
              </p>
              <p className="text-[length:max(0.8rem,calc(var(--orb)*0.036))] text-[#55615a]">
                You are working on: Thermodynamics, chapter 6
              </p>
              <p className="mt-[calc(var(--orb)*0.015)] text-[length:max(0.8rem,calc(var(--orb)*0.036))]">
                <span
                  ref={left}
                  className="block text-[length:calc(var(--orb)*0.066)] font-bold tabular-nums leading-tight"
                >
                  26:12
                </span>
                focus left
              </p>
              <span className="mt-[calc(var(--orb)*0.015)] rounded-lg bg-[#166534] px-[1.4em] py-[0.6em] text-[length:max(0.8rem,calc(var(--orb)*0.036))] font-semibold text-white short:hidden">
                Back to work
              </span>
            </div>
          </div>
        </div>

        <div className="container-q absolute inset-x-0 bottom-0 grid pb-8 md:pb-[5svh]">
          {BEATS.map((b, i) => (
            <div
              key={b.title}
              ref={(el) => {
                beats.current[i] = el;
              }}
              className={cn(
                "col-start-1 row-start-1 self-end md:grid md:grid-cols-[7fr_5fr] md:items-end md:gap-12",
                i && "invisible opacity-0",
              )}
            >
              <h2 className="text-[2.1rem] font-semibold leading-[1.02] md:text-[clamp(2.5rem,min(4.6vw,9svh),5rem)]">
                {b.title}
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-white/85 md:mt-0 md:text-lg short:text-base short:leading-snug">
                {b.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
