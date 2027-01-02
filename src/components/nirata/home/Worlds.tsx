import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { WORLDS, type WorldId } from "../world/worlds";
import type { createPlayer } from "../world/sounds";

const PLACES: { id: WorldId; film: string; x: string }[] = [
  { id: "forest", film: "forest", x: "30%" },
  { id: "ocean", film: "ocean", x: "88%" },
  { id: "cosmic", film: "cosmic", x: "72%" },
  { id: "study", film: "study", x: "88%" },
  { id: "zen", film: "zen", x: "28%" },
  { id: "mountain", film: "mountain", x: "24%" },
  { id: "cyber", film: "cyber", x: "50%" },
  { id: "flow", film: "flow", x: "50%" },
];

const isPhone = () => innerWidth < 900;

/** Eight places side by side. The one you stand in front of opens and starts to move. */
export function Worlds() {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const [sound, setSound] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof createPlayer>>(undefined);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setSeen(!!e?.isIntersecting);
        if (!e?.isIntersecting) {
          player.current?.stop();
          setSound(false);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(row.current!);
    return () => {
      io.disconnect();
      player.current?.end();
    };
  }, []);

  // Only the open place plays.
  useEffect(() => {
    row.current!.querySelectorAll("video").forEach((v) => {
      if (Number(v.dataset["i"]) === at && seen && !document.hidden) void v.play().catch(() => {});
      else v.pause();
    });
  }, [at, seen]);

  const go = (i: number) => {
    setAt(i);
    if (sound) player.current?.play(PLACES[i]!.id);
  };
  // On a phone the row is swiped, and the place in the middle is the open one.
  const swiped = useRef(0);
  const swipe = () => {
    clearTimeout(swiped.current);
    swiped.current = window.setTimeout(() => {
      const el = row.current;
      if (!el || !isPhone()) return;
      const r = el.getBoundingClientRect();
      const gaps = [...el.children].map((c) => {
        const k = c.getBoundingClientRect();
        return Math.abs(k.left + k.width / 2 - r.left - r.width / 2);
      });
      const i = gaps.indexOf(Math.min(...gaps));
      if (i !== at) go(i);
    }, 90);
  };
  const toggle = async () => {
    if (sound) {
      player.current?.stop();
      return setSound(false);
    }
    setSound(true);
    player.current ??= (await import("../world/sounds")).createPlayer();
    player.current.play(PLACES[at]!.id);
  };

  return (
    <section className="nx-worlds">
      <div className="nx-wrap nx-worlds-head">
        <h2>Somewhere to be while you work.</h2>
        <div>
          <p>
            Eight places come with the app, full screen behind your timer. They move, and most of
            them make a sound.
          </p>
          <button type="button" className="nx-sound" aria-pressed={sound} onClick={toggle}>
            {sound ? <Volume2 /> : <VolumeX />}
            {sound ? `Playing ${WORLDS[PLACES[at]!.id].name}` : "Listen to this place"}
          </button>
        </div>
      </div>
      <div ref={row} className="nx-row" onScroll={swipe}>
        {PLACES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={cn("nx-place", i === at && "is-open")}
            aria-pressed={i === at}
            aria-label={`${WORLDS[p.id].name}. ${WORLDS[p.id].line}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && go(i)}
            onFocus={() => go(i)}
            onClick={(e) => {
              go(i);
              e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
            }}
          >
            <img
              src={`/assets/home/world/${p.film}.webp`}
              alt=""
              loading="lazy"
              style={{ objectPosition: `${p.x} 50%` }}
            />
            {seen && (i === at || (Math.abs(i - at) === 1 && !isPhone())) && (
              <video
                data-i={i}
                src={`/assets/home/world/${p.film}.mp4`}
                muted
                loop
                playsInline
                autoPlay={i === at}
                preload="auto"
                style={{ objectPosition: `${p.x} 50%` }}
              />
            )}
            <span className="nx-place-name">
              <b>{WORLDS[p.id].name}</b>
              <span>{WORLDS[p.id].line}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
