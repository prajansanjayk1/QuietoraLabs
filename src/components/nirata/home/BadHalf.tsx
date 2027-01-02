import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const PARTS = [
  { name: "Shorts", note: "The row that never ends" },
  { name: "Suggestions", note: "Whatever comes after the lecture" },
  { name: "Comments", note: "Someone is wrong in there. Leave them" },
] as const;

const SHORTS = [
  ["raccoon", "He opened the fridge again"],
  ["coffee", "Latte art gone wrong"],
  ["cat", "She heard the packet"],
  ["canal", "24 hours on a boat"],
] as const;
const NEXT = [
  ["rocket", "Every rocket that did not come back", "2.1M views"],
  ["field", "I woke up at 4 am for 30 days", "840K views"],
  ["canal", "The city with no roads", "5.6M views"],
  ["coffee", "I tried 40 coffees in one day", "1.3M views"],
  ["raccoon", "Raccoon breaks into bakery", "9M views"],
] as const;

/** A video page loses its bad half while the page is scrolled. The switches do the same by hand. */
export function BadHalf() {
  const root = useRef<HTMLElement>(null);
  const [shut, setShut] = useState([false, false, false]);

  useEffect(() => {
    const el = root.current!;
    let before = -1;
    let queued = false;
    const on = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const r = el.getBoundingClientRect();
        const p = -r.top / Math.max(1, r.height - innerHeight);
        const n = p < 0.16 ? 0 : p < 0.4 ? 1 : p < 0.64 ? 2 : 3;
        if (n === before) return;
        before = n;
        setShut([n > 0, n > 1, n > 2]);
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  return (
    <section ref={root} className="nx-half">
      <div className="nx-half-pin">
        <div className="nx-wrap nx-half-grid">
          <div>
            <h2>Keep the lecture. Lose the rest.</h2>
            <ul>
              {PARTS.map((p, i) => (
                <li key={p.name}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shut[i]}
                    aria-label={`Hide ${p.name}`}
                    onClick={() => setShut((s) => s.map((v, k) => (k === i ? !v : v)))}
                  >
                    <span>
                      <b>{p.name}</b>
                      {p.note}
                    </span>
                    <i aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <p className="nx-small">
              Works on YouTube, Instagram, X, Reddit and LinkedIn, with our browser extension. Or
              close the whole site.
            </p>
          </div>
          <div className="nx-tube" aria-hidden>
            <div className="nx-tube-bar">
              <img src="/assets/home/logo/youtube.webp" alt="" width={22} height={22} />
              <span>youtube.com/watch</span>
            </div>
            <div className="nx-tube-body">
              <div className="nx-tube-main">
                <div className="nx-board">
                  <svg viewBox="0 0 640 360">
                    <g fill="none" stroke="#eef4ee" strokeLinecap="round" strokeWidth="2.6">
                      <path d="M70 44V286H352" />
                      <path d="M112 78C152 124 206 146 268 154" stroke="#ffd68a" />
                      <path d="M268 154C284 194 306 226 334 250" />
                      <path d="M334 250C250 242 194 220 158 188" stroke="#8fe0e6" />
                      <path d="M158 188C142 156 124 118 112 78" />
                    </g>
                    <g fill="#eef4ee" fontFamily="Georgia,serif" fontStyle="italic" fontSize="24">
                      <text x="44" y="58">
                        P
                      </text>
                      <text x="346" y="314">
                        V
                      </text>
                      <text x="200" y="118" fill="#ffd68a">
                        T₁
                      </text>
                      <text x="214" y="264" fill="#8fe0e6">
                        T₂
                      </text>
                      <text x="404" y="128" fontSize="36">
                        η = 1 − T₂ / T₁
                      </text>
                      <text x="404" y="186" fontSize="26">
                        = 1 − 300 / 500
                      </text>
                      <text x="404" y="238" fontSize="26" fill="#8fe0e6">
                        = 0.4
                      </text>
                      <path d="M402 252H474" stroke="#8fe0e6" strokeWidth="2.4" />
                    </g>
                  </svg>
                  <span className="nx-seek" />
                </div>
                <p className="nx-tube-title">Thermodynamics 6: the Carnot cycle</p>
                <div className={cn("nx-fold", shut[0] && "is-shut")}>
                  <div>
                    <div className="nx-shorts">
                      {SHORTS.map(([photo, t]) => (
                        <span key={t}>
                          <img src={`/assets/home/photo/${photo}.webp`} alt="" loading="lazy" />
                          <b>{t}</b>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={cn("nx-fold", shut[2] && "is-shut")}>
                  <div>
                    <div className="nx-comments">
                      <p>
                        <i style={{ background: "#d0634a" }}>A</i>who is here the night before the
                        exam
                      </p>
                      <p>
                        <i style={{ background: "#35658c" }}>V</i>at 12:40 he is wrong and I can
                        prove it
                      </p>
                      <p>
                        <i style={{ background: "#7c4f86" }}>S</i>first
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className={cn("nx-next", shut[1] && "is-shut")}>
                <div>
                  {NEXT.map(([photo, t, v]) => (
                    <p key={t}>
                      <img src={`/assets/home/photo/${photo}.webp`} alt="" loading="lazy" />
                      <b>{t}</b>
                      {v}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
