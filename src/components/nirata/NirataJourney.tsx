import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { CornerWaves, NirataMark } from "./NirataMark";
import type { NirataSceneHandle } from "./scene";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Fades in over `a` to `b` and out over `c` to `d`. */
const windowed = (p: number, a: number, b: number, c: number, d: number) =>
  Math.min(clamp01((p - a) / (b - a)), 1 - clamp01((p - c) / (d - c)));

/** The entrance starts this far along the walk and travels back to the logo. */
const ENTRANCE_FROM = 0.94;
const ENTRANCE_MS = 2700;
/** Longer than this to get the 3D scene, and the page opens without the entrance. */
const PATIENCE_MS = 2600;
const SEEN = "nirata-entered";

/**
 * Runs before first paint. `entered` on <html> means the opening text may show. It is set at
 * once for reduced motion, a repeat visit in this tab, or a page restored part-way down, and
 * by a timer in case the rest of the script never arrives.
 */
const beforePaint = `(function(){var r=document.documentElement;try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("${SEEN}")||innerHeight<520)r.classList.add("entered")}catch(e){r.classList.add("entered")}setTimeout(function(){r.classList.add("entered")},6000)})()`;

const loadScene = () => import("./scene");

/** Writes a style only when it changes, so idle frames cost the page nothing. */
function styler() {
  const seen = new Map<HTMLElement, string>();
  return (el: HTMLElement | null | undefined, opacity: number, y = 0) => {
    if (!el) return;
    const key = `${opacity.toFixed(3)}|${y.toFixed(1)}`;
    if (seen.get(el) === key) return;
    seen.set(el, key);
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = y ? `translate3d(0, ${y.toFixed(1)}px, 0)` : "";
    el.style.visibility = opacity < 0.004 ? "hidden" : "";
  };
}

/**
 * The opening of the site. A sun rises, the view travels back out between the hills, and the
 * landscape settles into the Nirata logo beside `children`. Scrolling then walks back in.
 * With reduced motion, a short screen, or no WebGL, the plain logo stays and nothing is pinned.
 */
export function NirataJourney({
  children,
  lines,
}: {
  children: ReactNode;
  lines: readonly [string, string];
}) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const waves = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const captions = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const root = section.current;
    const view = stage.current;
    const surface = canvas.current;
    const logo = still.current;
    const copy = intro.current;
    if (!root || !view || !surface || !logo || !copy) return;

    const page = document.documentElement;
    const enter = () => {
      page.classList.add("entered");
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {
        // Private windows can refuse storage. The entrance then plays again next time.
      }
    };
    // On a short screen the opening is taller than the window, so pinning it would hide the buttons.
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      view.offsetHeight > window.innerHeight + 1
    ) {
      enter();
      return;
    }

    let scene: NirataSceneHandle | undefined;
    let frame = 0;
    let last = 0;
    let shown = 0;
    let drawn = -1;
    let odd = false;
    let onScreen = true;
    let closed = false;
    let software = false;
    /** Too slow to keep the scene moving while nothing happens. The plain logo stands in at rest. */
    let lean = false;
    let moved = true;
    let entrance = page.classList.contains("entered") ? 1 : 0;
    let ratio = 1;
    let floor = 1;
    let times: number[] = [];
    const cleanups: (() => void)[] = [];
    const style = styler();
    const patience = window.setTimeout(() => {
      if (scene) return;
      entrance = 1;
      enter();
    }, PATIENCE_MS);

    const measure = () => {
      if (!scene) return;
      const box = view.getBoundingClientRect();
      const mark = logo.getBoundingClientRect();
      scene.resize(box.width, box.height);
      scene.setRest({
        x: mark.left - box.left,
        y: mark.top - box.top,
        width: mark.width,
        height: mark.height,
      });
      moved = true;
      wake();
    };

    const progress = () => {
      const box = root.getBoundingClientRect();
      return clamp01(-box.top / Math.max(1, box.height - view.offsetHeight));
    };

    /** Trades sharpness for smoothness when frames run long. It only ever steps down. */
    const govern = (ms: number) => {
      if (ms > 250 || ratio <= floor) return;
      times.push(ms);
      if (times.length < 24) return;
      const middle = times.sort((a, b) => a - b)[12] ?? 0;
      times = [];
      if (middle < 23) return;
      ratio = Math.max(floor, ratio * 0.8);
      scene?.setRatio(ratio);
      if (ratio < 1) lean = true;
    };

    const draw = (now: number) => {
      frame = 0;
      if (!scene || !onScreen || document.hidden || closed) return;
      const ms = now - last;
      const dt = Math.min(ms / 1000, 0.1);
      last = now;

      const target = progress();
      shown += (target - shown) * (1 - Math.exp(-10 * dt));
      if (Math.abs(target - shown) < 0.0005) shown = target;

      let p = shown;
      if (entrance < 1) {
        // Anyone who scrolls has seen enough. Hurry it along rather than cutting it off.
        entrance = Math.min(
          1,
          entrance + (Math.min(ms, 100) / ENTRANCE_MS) * (target > 0.01 ? 4 : 1),
        );
        p = Math.max(shown, ENTRANCE_FROM * (1 - easeInOut(entrance)));
        if (entrance > 0.74) enter();
      }

      const travelling = p !== drawn;
      drawn = p;
      odd = !odd;
      if (travelling) govern(ms);
      else times = [];
      // At rest the logo only sways, which needs half the frames, and none without a graphics chip.
      if (travelling || moved || (!lean && odd)) {
        scene.render(p, dt * (travelling ? 1 : 2), lean ? 0 : now / 1000);
        moved = false;
      }

      const away = clamp01(p / 0.14);
      style(copy, entrance < 1 && target < 0.01 ? 1 : 1 - away, entrance < 1 ? 0 : away * -28);
      copy.inert = away > 0.8 && entrance >= 1;
      style(waves.current, 1 - clamp01(p / 0.3));
      style(ground.current, clamp01((p - 0.1) / 0.3));
      const strength =
        entrance < 1
          ? [0, 0]
          : [windowed(p, 0.42, 0.52, 0.64, 0.71), windowed(p, 0.74, 0.86, 2, 3)];
      captions.current.forEach((line, i) => {
        const s = strength[i] ?? 0;
        style(line, s, (1 - s) * 22);
      });

      if (lean && !travelling && entrance >= 1) {
        if (p < 0.002) root.dataset["rest"] = "true";
        return; // Scrolling, resizing or coming back into view starts it again.
      }
      if (travelling) delete root.dataset["rest"];
      frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (frame || !scene || closed) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const start = async () => {
      try {
        const { createNirataScene, drawsInSoftware } = await loadScene();
        if (closed) return;
        software = drawsInSoftware();
        lean = software;
        const touch = window.matchMedia("(pointer: coarse)").matches;
        const dpr = window.devicePixelRatio || 1;
        ratio = software ? Math.min(dpr, 1) : Math.min(dpr, touch ? 1.75 : 2);
        floor = software ? 0.5 : Math.min(ratio, touch ? 1 : 0.75);
        scene = createNirataScene(surface, { ratio });
      } catch {
        enter(); // No WebGL: the plain logo is already on the page.
        return;
      }
      const ready = scene;
      window.clearTimeout(patience);
      shown = progress();
      if (shown > 0.02) entrance = 1;
      if (entrance >= 1) enter();
      root.dataset["live"] = "true";
      measure();

      const sizes = new ResizeObserver(measure);
      sizes.observe(view);
      sizes.observe(logo);
      const visible = new IntersectionObserver(([entry]) => {
        onScreen = entry?.isIntersecting ?? true;
        if (onScreen) wake();
      });
      visible.observe(root);
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || lean) return;
        ready.setPointer(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
        );
      };
      const onLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(frame);
        closed = true;
        delete root.dataset["live"];
        delete root.dataset["rest"];
        enter();
        copy.inert = false;
        for (const el of [copy, waves.current, ground.current]) el?.removeAttribute("style");
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      document.addEventListener("visibilitychange", wake);
      surface.addEventListener("webglcontextlost", onLost);
      cleanups.push(
        () => sizes.disconnect(),
        () => visible.disconnect(),
        () => window.removeEventListener("pointermove", onPointer),
        () => window.removeEventListener("scroll", wake),
        () => document.removeEventListener("visibilitychange", wake),
        () => surface.removeEventListener("webglcontextlost", onLost),
      );
      wake();
    };
    void start();

    return () => {
      closed = true;
      window.clearTimeout(patience);
      cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
      scene?.dispose();
      delete root.dataset["live"];
      delete root.dataset["rest"];
    };
  }, []);

  return (
    <section
      ref={section}
      className="group/journey relative -mt-16 bg-[#eefaf8] data-live:h-[340svh]"
    >
      <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      <noscript>
        <style>{`.enter,.enter-letter{opacity:1!important;transform:none!important}.enter-sun{display:none}`}</style>
      </noscript>
      <div
        ref={stage}
        className="relative flex min-h-svh items-center overflow-hidden bg-[linear-gradient(180deg,#f6fafe_0%,#fbfdff_45%,#eefaf8_100%)] group-data-live/journey:sticky group-data-live/journey:top-0 group-data-live/journey:h-svh"
      >
        <div ref={waves} className="absolute inset-0">
          <CornerWaves className="enter enter-fade" />
          <p
            className="enter absolute inset-x-0 bottom-7 hidden text-center text-sm text-muted-foreground group-data-live/journey:[@media(min-height:760px)]:block"
            style={{ "--d": "1300ms" } as CSSProperties}
          >
            Scroll to walk in
          </p>
        </div>
        <div className="enter-sun" aria-hidden />
        <canvas
          ref={canvas}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-data-live/journey:opacity-100 group-data-rest/journey:opacity-0"
        />
        {/* The hills melt into the colour of the section below. */}
        <div
          ref={ground}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[26svh] bg-[linear-gradient(180deg,transparent,#eefaf8)] opacity-0"
        />
        <div className="container-q relative grid items-center gap-8 pb-10 pt-20 md:grid-cols-[1fr_1.15fr] md:gap-14 md:py-24 lg:gap-20">
          <div
            ref={still}
            className="mx-auto w-[min(62vw,30svh)] group-data-live/journey:opacity-0 group-data-rest/journey:opacity-100 md:mx-0 md:w-full md:max-w-[min(30rem,62svh)] md:justify-self-end"
          >
            <NirataMark className="enter enter-fade w-full" />
          </div>
          <div ref={intro}>{children}</div>
        </div>
        {lines.map((line, i) => (
          <p
            key={line}
            ref={(node) => {
              captions.current[i] = node;
            }}
            className="pointer-events-none absolute inset-x-0 top-[20svh] hidden px-6 text-center font-display text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-navy opacity-0 group-data-live/journey:block sm:text-5xl lg:text-6xl"
          >
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
