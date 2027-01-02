import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { WINDOWS } from "@/lib/nirata-offer";
import { clamp, createFilm, isCalm, mix, ramp } from "./film";

const DIR = "/assets/home/climb";
const pad = (i: number, n: number) => String(i).padStart(n, "0");

/** The noise. x and y are where it hangs over the lake, `near` how close it is to the eye. */
const NOISE = [
  {
    app: "instagram",
    name: "Instagram",
    text: "4 new reels for you",
    x: 48,
    y: 17,
    near: 0.75,
    tilt: -4,
  },
  {
    app: "youtube",
    name: "YouTube",
    text: "Ranking every hostel mess",
    x: 79,
    y: 68,
    near: 1.1,
    tilt: 3,
  },
  {
    app: "whatsapp",
    name: "Class group",
    text: "47 unread messages",
    x: 43,
    y: 74,
    near: 0.9,
    tilt: 2,
  },
  {
    app: "discord",
    name: "Discord",
    text: "Rohan is live in general",
    x: 80,
    y: 12,
    near: 0.8,
    tilt: 5,
  },
  {
    app: "netflix",
    name: "Netflix",
    text: "Next episode in 5 seconds",
    x: 58,
    y: 84,
    near: 0.7,
    tilt: -3,
  },
  {
    app: "snapchat",
    name: "Snapchat",
    text: "Your streak ends tonight",
    x: 84,
    y: 40,
    near: 1.25,
    tilt: -5,
  },
  { app: "x", name: "X", text: "Trending: last over", x: 53, y: 50, near: 0.62, tilt: 4 },
] as const;

/** More of it, met on the way up. `at` is the moment it passes the middle of the screen. */
const PASSING = [
  {
    app: "instagram",
    name: "Instagram",
    text: "Because you watched one reel",
    x: 62,
    at: 0.17,
    near: 1.2,
    tilt: 6,
  },
  {
    app: "youtube",
    name: "YouTube",
    text: "Recommended: part 94",
    x: 47,
    at: 0.2,
    near: 1.35,
    tilt: -5,
  },
  {
    app: "steam",
    name: "Steam",
    text: "Your friend started a game",
    x: 70,
    at: 0.235,
    near: 0.9,
    tilt: 3,
  },
  {
    app: "reddit",
    name: "Reddit",
    text: "312 comments and counting",
    x: 52,
    at: 0.26,
    near: 1.1,
    tilt: -3,
  },
  {
    app: "telegram",
    name: "Telegram",
    text: "Movie channel: new file",
    x: 74,
    at: 0.285,
    near: 0.8,
    tilt: 4,
  },
] as const;

function Notice({ app, name, text }: { app: string; name: string; text: string }) {
  return (
    <span className="nx-notice">
      <img src={`/assets/home/logo/${app}.webp`} alt="" width={40} height={40} />
      <span>
        <b>{name}</b>
        {text}
      </span>
    </span>
  );
}

/** Scrolling down is rising: off the lake, out of the noise, through the clouds, into the quiet. */
export function Climb() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const calm = isCalm();
    const tall = innerWidth / innerHeight < 0.8;
    const small = Math.min(innerWidth, innerHeight) < 600;
    const scene = $<HTMLCanvasElement>(".nx-scene");
    const ball = $<HTMLCanvasElement>(".nx-balloon canvas");
    const count = tall ? 90 : 150;
    const turns = tall ? 36 : 72;
    const film = createFilm(scene, {
      count,
      url: (i) => `${DIR}/${tall ? "t" : "w"}/${pad(i, 3)}.webp`,
      keep: tall ? 10 : 20,
      // No sharper than the pictures are. The phone's graphics chip does the stretching for free.
      maxWidth: tall ? 720 : 1920,
      onFirst: () => el.classList.add("is-drawn"),
    });
    const balloon = createFilm(ball, {
      count: turns,
      url: (i) => `${DIR}/${tall ? "c" : "b"}/${pad(i, 2)}.webp`,
      keep: tall ? 8 : 16,
      clear: true,
      maxWidth: tall ? 432 : 691,
      onFirst: () => el.classList.add("has-balloon"),
    });

    const parts = {
      balloon: $(".nx-balloon"),
      shade: $(".nx-shade"),
      haze: $(".nx-haze"),
      hero: $(".nx-hero"),
      one: $(".nx-line-1"),
      two: $(".nx-line-2"),
      quiet: $(".nx-quiet"),
      app: $(".nx-app"),
      mist: $(".nx-mist"),
      say: $(".nx-say"),
      noise: [...el.querySelectorAll<HTMLElement>(".nx-noise")],
      passing: [...el.querySelectorAll<HTMLElement>(".nx-pass")],
    };
    // Only what has changed is written, so that a still part costs nothing.
    const was = new Map<HTMLElement, { o: string; t: string }>();
    const put = (e: HTMLElement, opacity: number, transform: string) => {
      const old = was.get(e);
      const o = opacity < 0.004 ? "0" : opacity.toFixed(3);
      if (old?.o !== o) {
        e.style.visibility = o === "0" ? "hidden" : "visible";
        e.style.opacity = o;
      }
      const t = o === "0" ? (old?.t ?? "") : transform;
      if (t && old?.t !== t) e.style.transform = t;
      was.set(e, { o, t });
    };
    let idle = "";

    let top = 0;
    let span = 1;
    let H = innerHeight;
    let W = innerWidth;
    const measure = () => {
      const r = el.getBoundingClientRect();
      H = innerHeight;
      W = innerWidth;
      top = r.top + scrollY;
      span = Math.max(1, r.height - H);
      film.resize();
      balloon.resize();
      wake();
    };

    const show = (p: number) => {
      // The film is spent on the climb. Above the clouds it slows down for the app.
      film.draw(mix(0, count - 1, p < 0.62 ? (p / 0.62) * 0.66 : mix(0.66, 1, (p - 0.62) / 0.38)));
      balloon.draw(p * (turns - 1));

      // The balloon: beside the words, then up through the cloud, then off to a corner.
      const inCloud = ramp(0.29, 0.35, p) * (1 - ramp(0.395, 0.455, p));
      put(parts.shade, 1 - ramp(0.24, 0.32, p), "none");
      // Light comes through the cloud from above.
      put(parts.haze, inCloud * mix(0.3, 0.62, ramp(0.33, 0.41, p)), "none");
      const away = ramp(0.6, 0.78, p);
      const bx = tall
        ? mix(mix(0, -0.02, ramp(0, 0.3, p)), 0.3, away)
        : mix(mix(0, -0.2, ramp(0.1, 0.5, p)), 0.11, away);
      const by = mix(mix(0, tall ? -0.06 : 0.02, ramp(0.05, 0.4, p)), tall ? -0.27 : -0.2, away);
      const bs = mix(mix(1, 0.94, ramp(0, 0.5, p)), tall ? 0.34 : 0.4, away);
      put(
        parts.balloon,
        1 - inCloud * 0.93,
        `translate3d(${(bx * W).toFixed(1)}px,${(by * H).toFixed(1)}px,0) scale(${bs.toFixed(4)})`,
      );

      // On a phone the words leave upwards with the page: below them is where the noise falls.
      const fade = tall ? ramp(0.02, 0.075, p) : ramp(0.05, 0.12, p);
      const shift = tall ? p * -1.6 : ramp(0, 0.12, p) * 0.34;
      put(parts.hero, 1 - fade, `translate3d(0,${(shift * H).toFixed(1)}px,0)`);
      parts.hero.inert = p > 0.1;
      parts.noise.forEach((n, i) => {
        const k = NOISE[i]!;
        // Heavy things: slow to let go, then they fall.
        const d = clamp(p / 0.26);
        const fall = (d * 0.7 + d * d * 1.5) * k.near * H;
        put(
          n,
          1 - ramp(0.2, 0.28, p),
          `translate3d(0,${fall.toFixed(1)}px,0) rotate(${(k.tilt * (1 + d * 5)).toFixed(2)}deg)`,
        );
      });
      parts.passing.forEach((n, i) => {
        const k = PASSING[i]!;
        const y = (p - k.at) * 9 * k.near;
        put(
          n,
          Math.abs(y) > 0.75 ? 0 : 1 - ramp(0.3, 0.335, p),
          `translate3d(0,${(y * H).toFixed(1)}px,0) rotate(${(k.tilt * (1 + y * 2)).toFixed(2)}deg)`,
        );
      });
      const line = (e: HTMLElement, a: number, b: number) => {
        const into = ramp(a, a + 0.035, p);
        const out = ramp(b - 0.035, b, p);
        put(e, into * (1 - out), `translate3d(0,${((out - (1 - into)) * 0.1 * H).toFixed(1)}px,0)`);
      };
      line(parts.one, 0.14, 0.27);
      line(parts.two, 0.305, 0.425);
      const q = ramp(0.47, 0.55, p);
      put(
        parts.quiet,
        q * (1 - ramp(0.62, 0.69, p)),
        `translate3d(0,${((1 - q) * 0.16 * H - ramp(0.6, 0.72, p) * 0.2 * H).toFixed(1)}px,0)`,
      );
      // The app comes up out of the clouds.
      const a = ramp(0.63, 0.85, p);
      put(
        parts.app,
        ramp(0.63, 0.66, p),
        `perspective(1400px) translate3d(0,${((1 - a) * 0.95 * H).toFixed(1)}px,0) rotateX(${((1 - a) * 26).toFixed(2)}deg) scale(${mix(0.82, 1, a).toFixed(4)})`,
      );
      put(parts.mist, tall ? ramp(0.74, 0.88, p) : ramp(0.86, 1, p), "none");
      put(
        parts.say,
        ramp(0.8, 0.88, p),
        `translate3d(0,${((1 - ramp(0.8, 0.88, p)) * 30).toFixed(1)}px,0)`,
      );
      const now = p < 0.3 ? "running" : "paused";
      if (now !== idle) el.style.setProperty("--idle", (idle = now));
    };

    let at = 0;
    let frame = 0;
    let last = 0;
    let started = false;
    const tick = (now: number) => {
      frame = 0;
      const to = clamp((scrollY - top) / span);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Scroll says how far; the balloon has weight and takes a moment to follow.
      if (!started || calm || Math.abs(to - at) > 0.35) at = to;
      else at += (to - at) * (1 - Math.exp(-(small ? 11 : 7.5) * dt));
      if (Math.abs(to - at) < 0.00015) at = to;
      started = true;
      show(at);
      if (at !== to) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      if (scrollY > top + span + H * 1.2 && started) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    measure();
    addEventListener("scroll", wake, { passive: true });
    let w0 = innerWidth;
    const resized = () => {
      // The address bar of a phone changes the height while scrolling. That is not a new layout.
      if (small && innerWidth === w0) return;
      w0 = innerWidth;
      measure();
    };
    addEventListener("resize", resized);
    return () => {
      removeEventListener("scroll", wake);
      removeEventListener("resize", resized);
      cancelAnimationFrame(frame);
      film.end();
      balloon.end();
    };
  }, []);

  const ready = WINDOWS.url !== "";
  return (
    <section ref={root} className="nx-climb" data-header="light" aria-label="What Nirata is">
      <div className="nx-stage">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${DIR}/t/000.webp`} />
          <img className="nx-poster" src={`${DIR}/w/000.webp`} alt="" fetchPriority="high" />
        </picture>
        <canvas className="nx-scene" aria-hidden />
        <div className="nx-shade" aria-hidden />
        <div className="nx-haze" aria-hidden />

        <p className="nx-quiet">Quiet.</p>

        <div className="nx-balloon" aria-hidden>
          <span className="nx-sway">
            <img src={`${DIR}/b/00.webp`} alt="" width={691} height={960} />
            <canvas />
          </span>
        </div>

        <div aria-hidden>
          {NOISE.map((n, i) => (
            <div key={n.app} className="nx-noise" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
              <span
                className="nx-bob"
                style={{ animationDelay: `${i * -1.7}s`, fontSize: `${0.72 + n.near * 0.26}rem` }}
              >
                <Notice {...n} />
              </span>
            </div>
          ))}
          {PASSING.map((n) => (
            <div
              key={n.text}
              className="nx-pass"
              style={{ left: `${n.x}%`, fontSize: `${0.72 + n.near * 0.3}rem` }}
            >
              <Notice {...n} />
            </div>
          ))}
        </div>

        <div className="nx-hero">
          <h1>
            Rise above
            <br />
            the noise.
          </h1>
          <p>
            Nirata shuts out the sites and apps that pull you away while you study or work on your
            Windows laptop.
          </p>
          <div className="nx-actions">
            {ready ? (
              <a className="nx-btn" href={WINDOWS.url} download>
                <ArrowDown /> Download for Windows
              </a>
            ) : (
              <Link className="nx-btn" to="/download">
                <ArrowDown /> Download for Windows
              </Link>
            )}
            <Link className="nx-link" to="/products/nirata">
              See how it works
            </Link>
          </div>
        </div>

        <p className="nx-line nx-line-1">It&apos;s only ever one reel.</p>
        <p className="nx-line nx-line-2">So shut the door on all of it.</p>

        <div className="nx-mist" aria-hidden />
        <div className="nx-app">
          <picture>
            <source
              media="(max-width: 699px)"
              srcSet="/assets/home/app/session-p.webp"
              width={900}
              height={951}
            />
            <img
              src="/assets/home/app/session.webp"
              srcSet="/assets/home/app/session-s.webp 900w, /assets/home/app/session.webp 2000w"
              sizes="(min-width: 1024px) 72vw, 92vw"
              width={2000}
              height={951}
              alt="A focus session running in Nirata: 49:59 left, the physics worksheet, 8 sites and apps kept out"
            />
          </picture>
        </div>
        <p className="nx-say">
          This is a session. Say what you&apos;re working on, hold to begin, and everything you
          chose stays shut until the time is up.
        </p>
      </div>
    </section>
  );
}
