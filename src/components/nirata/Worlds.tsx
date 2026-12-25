import { useState } from "react";
import { AppImage } from "@/components/site/AppImage";
import { cn } from "@/lib/utils";

const WORLDS = [
  ["ocean", "Deep Ocean", "Jellyfish in a slow current."],
  ["mountain", "Mountain Retreat", "Morning turns to evening over the ridges."],
  ["study", "Rainy Study Room", "Rain on the window, a warm lamp, the city at night."],
  ["zen", "Japanese Zen Garden", "Koi and lily pads in a sunlit pond."],
  ["forest", "Nirata Forest", "A tree that grows while you work."],
  ["cosmic", "Cosmic Focus", "A ringed planet turns from night to day."],
  ["cyber", "Cyber Focus", "Neon towers and moving data."],
  ["flow", "Minimal Flow", "Soft shapes, almost nothing."],
] as const;

export function Worlds() {
  const [at, setAt] = useState(0);
  // Only pictures that were asked for are loaded.
  const [seen, setSeen] = useState<number[]>([0]);
  const show = (i: number) => {
    setSeen((s) => (s.includes(i) ? s : [...s, i]));
    setAt(i);
  };
  return (
    <section className="bg-[#07131f] text-white">
      <div className="container-q pb-10 pt-24 md:pt-32">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] md:text-6xl">
          Somewhere to be while you work.
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
          A session can fill the screen with one of eight places. They move, they change as the
          round goes on, and leaving one never ends your session.
        </p>
      </div>
      <div className="mx-auto max-w-[110rem] md:px-6">
        <div className="relative aspect-[4/3] overflow-hidden md:aspect-[16/8] md:rounded-xl">
          {WORLDS.map(
            ([id, name], i) =>
              seen.includes(i) && (
                <AppImage
                  key={id}
                  name={`world-${id}`}
                  sizes="100vw"
                  alt={i === at ? `A session in ${name}` : ""}
                  className={cn(
                    "absolute inset-0 h-full object-cover transition-opacity duration-700",
                    i === at ? "opacity-100" : "opacity-0",
                  )}
                />
              ),
          )}
        </div>
      </div>
      <div className="container-q pb-24 pt-8 md:pb-32">
        <div
          role="group"
          aria-label="Choose a world"
          className="-mx-5 flex gap-x-7 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:gap-y-1 md:px-0"
        >
          {WORLDS.map(([id, name], i) => (
            <button
              key={id}
              type="button"
              aria-pressed={i === at}
              onClick={() => show(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
              className={cn(
                "shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-3 text-lg transition-colors focus-visible:outline-mint",
                i === at
                  ? "border-mint text-white"
                  : "border-transparent text-white/55 hover:text-white",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-4 text-white/70">
          {WORLDS[at]![2]}
        </p>
        <div className="mt-20 grid gap-8 border-t border-white/15 pt-14 md:mt-28 lg:grid-cols-[5fr_8fr] lg:gap-16">
          <h3 className="text-3xl font-semibold leading-tight">Sound, if you want it.</h3>
          <div>
            <p className="text-2xl leading-snug text-white/90 md:text-[2rem]">
              Rainy Library. Midnight Coding. Exam Preparation. Peaceful Reading. Morning Study.
              Forest Retreat.
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              Those are the mixes that come with it. Build your own from 17 sounds, play one of 23
              calm pieces, or add your own music. All of it is made on your computer, so it works
              without internet.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
