import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { LiveWorld } from "./LiveWorld";
import type { createPlayer } from "./sounds";
import { WORLDS, WORLD_IDS, pictureOf, type WorldId } from "./worlds";

type Player = ReturnType<typeof createPlayer>;

/** Fades its world in once the picture of it has arrived. The last one stays below until then. */
function Layer({
  id,
  variant,
  onShown,
}: {
  id: WorldId;
  variant: number;
  onShown: (id: WorldId) => void;
}) {
  const [ready, setReady] = useState(false);
  const loaded = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => onShown(id), 900);
    return () => clearTimeout(t);
  }, [ready, id, onShown]);
  return (
    <LiveWorld
      id={id}
      variant={variant}
      alt={`${WORLDS[id].name}: ${WORLDS[id].line}`}
      onPicture={loaded}
      className={cn("transition-opacity duration-[850ms]", ready ? "opacity-100" : "opacity-0")}
    />
  );
}

/** The eight worlds of the app, moving, with their weather, seasons and sound. */
export function WorldsExplorer() {
  const [at, setAt] = useState<WorldId>("cosmic");
  const [layers, setLayers] = useState<WorldId[]>(["cosmic"]);
  const [variant, setVariant] = useState(0);
  const [sound, setSound] = useState(false);
  const player = useRef<Player>(undefined);
  const wanted = useRef(false);
  const section = useRef<HTMLDivElement>(null);
  const world = WORLDS[at];
  const variants = "variants" in world ? world.variants : undefined;

  const go = (id: WorldId) => {
    if (id === at) return;
    setAt(id);
    setVariant(0);
    setLayers((l) => [...l.filter((x) => x !== id).slice(-1), id]);
    if (sound) player.current?.play(id);
  };
  const shown = useCallback(
    (id: WorldId) => setLayers((l) => (l.at(-1) === id && l.length > 1 ? [id] : l)),
    [],
  );
  const warm = (id: WorldId) => {
    const image = new Image();
    image.srcset = `${pictureOf(id)}-s.webp 1280w, ${pictureOf(id)}.webp 2560w`;
    image.sizes = "max(100vw, 178vh)";
  };

  const toggleSound = async () => {
    wanted.current = !sound;
    setSound(!sound);
    if (sound) return player.current?.stop();
    player.current ??= (await import("./sounds")).createPlayer();
    if (wanted.current) player.current.play(at);
  };

  // The sound belongs to what is on the screen, so it stops when the visitor moves on.
  useEffect(() => {
    if (!sound) return;
    const off = () => {
      wanted.current = false;
      player.current?.stop();
      setSound(false);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) off();
    });
    const hidden = () => document.hidden && off();
    io.observe(section.current!);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [sound]);
  useEffect(() => () => player.current?.end(), []);

  return (
    <section className="bg-[#07131f] text-white">
      <div className="container-q grid gap-x-12 gap-y-4 pb-12 pt-24 md:grid-cols-[7fr_5fr] md:items-end md:pb-16 md:pt-36">
        <h2 className="text-4xl font-semibold leading-[1.02] md:text-7xl">
          Somewhere to be while you work.
        </h2>
        <p className="max-w-md text-lg leading-relaxed text-white/85">
          Eight places come with the app. They move, they change as the round goes on, and leaving
          one never ends your session.
        </p>
      </div>
      <div
        ref={section}
        className="relative flex min-h-[max(100svh,36rem)] flex-col justify-end overflow-hidden"
      >
        {layers.map((id) => (
          <Layer key={id} id={id} variant={id === at ? variant : 0} onShown={shown} />
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26rem] max-h-[70%] bg-gradient-to-t from-[#050b12] via-[#050b12]/65 to-transparent" />

        <div className="container-q relative pb-6 pt-40 md:pb-8">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div aria-live="polite">
              <p
                key={at}
                className="world-name font-display text-3xl font-semibold tracking-tight md:text-5xl"
              >
                {world.name}
              </p>
              <p className="mt-2 text-lg text-white/85">{world.line}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {variants && (
                <div
                  role="group"
                  aria-label={at === "forest" ? "Season" : "Weather"}
                  className="flex gap-x-5"
                >
                  {variants.map((v, i) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={variant === i}
                      onClick={() => setVariant(i)}
                      className={cn(
                        "min-h-11 cursor-pointer text-lg underline-offset-8 focus-visible:outline-mint",
                        variant === i ? "underline decoration-2" : "text-white/75 hover:text-white",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                aria-pressed={sound}
                onClick={toggleSound}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-white px-5 font-medium text-navy transition-colors hover:bg-mint-soft focus-visible:outline-mint"
              >
                {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                {sound ? "Sound is on" : "Turn the sound on"}
              </button>
            </div>
          </div>
          <div
            role="group"
            aria-label="Choose a world"
            className="-mx-5 mt-7 flex gap-x-7 overflow-x-auto border-t border-white/25 px-5 [scrollbar-width:none] md:mx-0 md:justify-between md:gap-x-4 md:px-0"
          >
            {WORLD_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === at}
                onClick={(e) => {
                  go(id);
                  e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                }}
                onPointerEnter={() => warm(id)}
                className={cn(
                  "-mt-px min-h-12 shrink-0 cursor-pointer whitespace-nowrap border-t-2 pt-3 text-base transition-colors focus-visible:outline-mint",
                  id === at
                    ? "border-white text-white"
                    : "border-transparent text-white/75 hover:text-white",
                )}
              >
                {WORLDS[id].name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
