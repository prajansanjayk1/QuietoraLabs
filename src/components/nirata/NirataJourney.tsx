import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CornerWaves, NirataMark } from "./NirataMark";
import type { NirataSceneHandle } from "./scene";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Fades in over `a` to `b` and out over `c` to `d`. */
const windowed = (p: number, a: number, b: number, c: number, d: number) =>
  Math.min(clamp01((p - a) / (b - a)), 1 - clamp01((p - c) / (d - c)));

/**
 * The opening of the site. It first paints as the plain logo beside `children`.
 * Where the browser can draw it, a 3D copy takes the logo's place, and scrolling
 * walks through it. With reduced motion, a short screen, or no WebGL, the plain logo stays.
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
  const captions = useRef<(HTMLParagraphElement | null)[]>([]);

  useEffect(() => {
    const el = {
      section: section.current,
      stage: stage.current,
      canvas: canvas.current,
      still: still.current,
      intro: intro.current,
      waves: waves.current,
    };
    if (!el.section || !el.stage || !el.canvas || !el.still || !el.intro || !el.waves) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // On a short screen the opening is taller than the window, so pinning it would hide the buttons.
    if (el.stage.offsetHeight > window.innerHeight + 1) return;

    const {
      section: root,
      stage: view,
      canvas: surface,
      still: logo,
      intro: copy,
      waves: corner,
    } = el;
    let scene: NirataSceneHandle | undefined;
    let frame = 0;
    let last = 0;
    let shown = 0;
    let onScreen = true;
    let closed = false;
    const cleanups: (() => void)[] = [];

    const measure = () => {
      const box = view.getBoundingClientRect();
      const mark = logo.getBoundingClientRect();
      scene?.resize(box.width, box.height);
      scene?.setRest({
        x: mark.left - box.left,
        y: mark.top - box.top,
        width: mark.width,
        height: mark.height,
      });
    };

    const progress = () => {
      const box = root.getBoundingClientRect();
      return clamp01(-box.top / Math.max(1, box.height - window.innerHeight));
    };

    const draw = (now: number) => {
      frame = 0;
      if (!scene || !onScreen || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = progress();
      shown += (target - shown) * (1 - Math.exp(-9 * dt));
      if (Math.abs(target - shown) < 0.0004) shown = target;
      scene.render(shown, dt, now / 1000);

      const introLeft = 1 - clamp01(shown / 0.14);
      copy.style.opacity = String(introLeft);
      copy.style.transform = `translate3d(0, ${(1 - introLeft) * -24}px, 0)`;
      copy.inert = introLeft < 0.2;
      corner.style.opacity = String(1 - clamp01(shown / 0.3));
      const strength = [windowed(shown, 0.42, 0.52, 0.64, 0.71), windowed(shown, 0.74, 0.86, 2, 3)];
      captions.current.forEach((line, i) => {
        if (!line) return;
        const s = strength[i] ?? 0;
        line.style.opacity = String(s);
        line.style.transform = `translate3d(0, ${(1 - s) * 18}px, 0)`;
      });
      frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (frame || !scene || closed) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const start = async () => {
      try {
        const { createNirataScene } = await import("./scene");
        if (closed) return;
        scene = createNirataScene(surface);
      } catch {
        return; // No WebGL: the plain logo is already on the page.
      }
      const ready = scene;
      root.dataset["live"] = "true";
      measure();
      shown = progress();

      const sizes = new ResizeObserver(measure);
      sizes.observe(view);
      sizes.observe(logo);
      const visible = new IntersectionObserver(([entry]) => {
        onScreen = entry?.isIntersecting ?? true;
        if (onScreen) wake();
      });
      visible.observe(root);
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        ready.setPointer(
          (e.clientX / window.innerWidth) * 2 - 1,
          (e.clientY / window.innerHeight) * 2 - 1,
        );
      };
      const onLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(frame);
        frame = 0;
        closed = true;
        delete root.dataset["live"];
        copy.removeAttribute("style");
        copy.inert = false;
        corner.removeAttribute("style");
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", wake);
      surface.addEventListener("webglcontextlost", onLost);
      cleanups.push(
        () => sizes.disconnect(),
        () => visible.disconnect(),
        () => window.removeEventListener("pointermove", onPointer),
        () => document.removeEventListener("visibilitychange", wake),
        () => surface.removeEventListener("webglcontextlost", onLost),
      );
      wake();
    };
    void start();

    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
      scene?.dispose();
      delete root.dataset["live"];
    };
  }, []);

  return (
    <section ref={section} className="group/journey relative -mt-16 data-live:h-[320svh]">
      <div
        ref={stage}
        className="relative flex min-h-svh items-center overflow-hidden bg-[linear-gradient(180deg,#f6fafe_0%,#fbfdff_45%,#eefaf8_100%)] group-data-live/journey:sticky group-data-live/journey:top-0 group-data-live/journey:h-svh"
      >
        <div ref={waves} className="absolute inset-0">
          <CornerWaves />
        </div>
        <canvas
          ref={canvas}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-data-live/journey:opacity-100"
        />
        <div className="container-q relative grid items-center gap-8 pb-10 pt-20 md:grid-cols-[1fr_1.15fr] md:gap-14 md:py-24 lg:gap-20">
          <div
            ref={still}
            className="mx-auto w-[min(62vw,30svh)] transition-opacity duration-300 group-data-live/journey:opacity-0 md:mx-0 md:w-full md:max-w-[30rem]"
          >
            <NirataMark className="w-full" />
          </div>
          <div ref={intro}>{children}</div>
        </div>
        {lines.map((line, i) => (
          <p
            key={line}
            ref={(node) => {
              captions.current[i] = node;
            }}
            className={cn(
              "pointer-events-none absolute inset-x-0 top-[24svh] hidden px-6 text-center font-display text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.03em] text-navy opacity-0 group-data-live/journey:block sm:text-5xl lg:text-6xl",
            )}
          >
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
