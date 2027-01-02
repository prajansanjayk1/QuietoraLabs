import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { clamp, isCalm } from "./film";

/** What a desk looks like at half past ten. x, y, w in parts of the stage; z is the pile. */
const WINDOWS_OPEN = [
  {
    site: "instagram.com",
    logo: "instagram",
    photo: "raccoon",
    x: 3,
    y: 5,
    w: 19,
    r: -3,
    tall: true,
    text: "he knows what he did",
  },
  {
    site: "youtube.com",
    logo: "youtube",
    photo: "rocket",
    x: 62,
    y: 3,
    w: 34,
    r: 2,
    tall: false,
    text: "Every rocket that did not come back",
  },
  {
    site: "netflix.com",
    logo: "netflix",
    photo: "field",
    x: 20,
    y: 44,
    w: 36,
    r: -1.5,
    tall: false,
    text: "Next episode in 5",
  },
  {
    site: "reddit.com",
    logo: "reddit",
    photo: "coffee",
    x: 46,
    y: 12,
    w: 20,
    r: 3,
    tall: true,
    text: "rate my third coffee",
  },
  {
    site: "x.com",
    logo: "x",
    photo: "canal",
    x: 77,
    y: 38,
    w: 20,
    r: -2.5,
    tall: true,
    text: "posting from a boat, sorry",
  },
  {
    site: "web.whatsapp.com",
    logo: "whatsapp",
    photo: "cat",
    x: 7,
    y: 47,
    w: 17,
    r: 3.5,
    tall: true,
    text: "look at her face",
  },
] as const;

const HOLD = 1500;

/** The gesture of the app. Hold, and everything on the desk closes until only the work is left. */
export function HoldToBegin() {
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"open" | "holding" | "begun">("open");
  const held = useRef(false);
  const at = useRef(0);
  const frame = useRef(0);

  const show = (h: number) => {
    const wins = stage.current!.querySelectorAll<HTMLElement>(".nx-win");
    const n = wins.length;
    wins.forEach((w, k) => {
      // The top of the pile goes first.
      const i = n - 1 - k;
      const t = clamp((h * (n + 1.6) - i) / 2.2);
      const e = t * t * (3 - 2 * t);
      w.style.transform = `translate3d(0,${(e * 46).toFixed(2)}%,0) rotate(${(WINDOWS_OPEN[k]!.r * (1 - e)).toFixed(2)}deg) scale(${(1 - e * 0.72).toFixed(3)})`;
      w.style.opacity = (1 - clamp((e - 0.55) / 0.45)).toFixed(3);
      w.style.visibility = e > 0.995 ? "hidden" : "visible";
    });
    bar.current!.style.transform = `scaleX(${h.toFixed(4)})`;
  };

  const run = () => {
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      at.current = clamp(at.current + (held.current ? dt / HOLD : -dt / 420));
      show(at.current);
      if (at.current >= 1) {
        held.current = false;
        return setState("begun");
      }
      if (at.current > 0 || held.current) frame.current = requestAnimationFrame(tick);
      else setState("open");
    };
    frame.current = requestAnimationFrame(tick);
  };
  const press = () => {
    if (state === "begun" || held.current) return;
    held.current = true;
    setState("holding");
    if (isCalm()) at.current = 1;
    run();
  };
  const release = () => {
    if (!held.current) return;
    held.current = false;
  };
  const again = () => {
    held.current = false;
    setState("holding");
    at.current = 0.999;
    run();
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <section className="nx-hold" id="how">
      <div className="nx-wrap nx-hold-head">
        <h2>Hold to begin. Watch your desk go quiet.</h2>
        <p>
          Starting takes a second of holding on purpose, so you mean it. Pick a ready profile or
          make your own. Deep work closes 64 sites and 11 apps.
        </p>
      </div>
      <div ref={stage} className="nx-desk">
        <article className="nx-page">
          <h3>6. Thermodynamics</h3>
          <h4>The Carnot cycle</h4>
          <p>
            A heat engine takes heat Q₁ from a hot body at T₁, turns part of it into work, and gives
            the rest, Q₂, to a cold body at T₂.
          </p>
          <svg viewBox="0 0 300 168" aria-label="Pressure and volume in a Carnot cycle">
            <path d="M34 12V148H286" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M70 26C98 56 132 70 172 76C184 100 204 122 236 136C178 130 138 116 108 96C92 78 78 52 70 26Z"
              fill="#12807f"
              fillOpacity=".14"
              stroke="#12807f"
              strokeWidth="2"
            />
            <g fontSize="12" fill="currentColor">
              <text x="18" y="22">
                P
              </text>
              <text x="276" y="164">
                V
              </text>
              <text x="122" y="58">
                T₁
              </text>
              <text x="146" y="134">
                T₂
              </text>
            </g>
          </svg>
          <p>
            Its efficiency depends only on the two temperatures: <i>η = 1 − T₂ / T₁</i>. No engine
            working between them can do better.
          </p>
          <p>
            <mark>Exercise 6.4.</mark> An engine works between 500 K and 300 K. Find the largest
            efficiency it can have.
          </p>
        </article>
        <div aria-hidden>
          {WINDOWS_OPEN.map((w) => (
            <div
              key={w.site}
              className={`nx-win${w.tall ? " is-tall" : ""}`}
              style={{
                left: `${w.x}%`,
                top: `${w.y}%`,
                width: `${w.w}%`,
                transform: `rotate(${w.r}deg)`,
              }}
            >
              <span className="nx-win-bar">
                <img src={`/assets/home/logo/${w.logo}.webp`} alt="" width={18} height={18} />
                {w.site}
                <i />
              </span>
              <span className="nx-win-view">
                <img src={`/assets/home/photo/${w.photo}.webp`} alt="" loading="lazy" />
                <b>{w.text}</b>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="nx-hold-foot">
        <button
          type="button"
          className={`nx-holdbtn is-${state}`}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              press();
            }
          }}
          onKeyUp={release}
          onBlur={release}
          disabled={state === "begun"}
        >
          <span ref={bar} className="nx-holdbar" />
          <span className="nx-holdtext">
            {state === "begun" ? (
              <>
                <Check /> Only the work is left
              </>
            ) : state === "holding" ? (
              "Keep holding"
            ) : (
              "Hold to begin"
            )}
          </span>
        </button>
        <p aria-live="polite">
          {state === "begun" ? (
            <button type="button" className="nx-link" onClick={again}>
              Open it all again
            </button>
          ) : (
            "Press and hold. Let go early and it all comes back."
          )}
        </p>
      </div>
    </section>
  );
}
