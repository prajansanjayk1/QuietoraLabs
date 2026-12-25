import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { hasGraphicsChip, noteSlowDevice, savesData, wantsLessMotion } from "./device";
import type { RunningWorld } from "./engine";
import { WORLDS, pictureOf, type WorldId } from "./worlds";

/** Seconds for a round to pass in a world nobody is steering. */
const ROUND = 80;

/** Goes from `from` up to the end of the round, back to its start, and so on. */
const wander = (from: number) => (seconds: number) => {
  const k = (from + seconds / ROUND) % 2;
  return k > 1 ? 2 - k : k;
};

/**
 * One of the app's worlds, filling its parent. A sharp picture comes first. With a graphics chip
 * the app's own drawing takes over from it. Without one a short film of it does. When the visitor
 * asked for less motion, the picture stays.
 */
export function LiveWorld({
  id,
  variant = 0,
  alt = "",
  eager,
  onPicture,
  className,
}: {
  id: WorldId;
  variant?: number;
  alt?: string;
  eager?: boolean;
  onPicture?: () => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const world = useRef<RunningWorld>(undefined);
  const chosen = useRef(variant);
  const [mode, setMode] = useState<"picture" | "live" | "film">("picture");
  const [moving, setMoving] = useState(false);

  // A picture that was in the page from the server can be loaded before React listens for it.
  useEffect(() => {
    if (picture.current?.complete) onPicture?.();
  }, [onPicture]);

  useEffect(() => {
    chosen.current = variant;
    world.current?.setVariant(variant);
  }, [variant]);

  // Which way of moving suits this device is decided when the world comes near.
  useEffect(() => {
    if (wantsLessMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setMode(hasGraphicsChip() ? "live" : savesData() ? "picture" : "film");
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== "live") return;
    let closed = false;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      world.current?.setRunning(visible);
    });
    const giveUp = () => {
      if (closed) return;
      noteSlowDevice();
      setMoving(false);
      setMode(savesData() ? "picture" : "film");
    };
    import("./engine").then(({ runWorld }) => {
      if (closed || !canvas.current) return;
      world.current = runWorld(canvas.current, {
        id,
        variant: chosen.current,
        progress: wander(WORLDS[id].at),
        onReady: () => setMoving(true),
        onSlow: giveUp,
      });
      if (!world.current) return giveUp();
      world.current.setRunning(visible);
    }, giveUp);
    io.observe(box.current!);
    return () => {
      closed = true;
      io.disconnect();
      world.current?.end();
      world.current = undefined;
    };
  }, [mode, id]);

  useEffect(() => {
    if (mode !== "film") return;
    const io = new IntersectionObserver(([e]) => {
      const v = film.current;
      if (!v) return;
      if (e?.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(box.current!);
    return () => io.disconnect();
    // The film exists only for the first weather or season. The others stay pictures.
  }, [mode, variant]);

  const src = pictureOf(id, variant);
  const fill = "absolute inset-0 h-full w-full object-cover";
  const style = { objectPosition: `${WORLDS[id].side} 50%` };
  return (
    <div ref={box} className={cn("absolute inset-0 overflow-hidden", className)}>
      <img
        key={src}
        ref={picture}
        src={`${src}.webp`}
        srcSet={`${src}-s.webp 1280w, ${src}.webp 2560w`}
        sizes="max(100vw, 178vh)"
        width={2560}
        height={1440}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={onPicture}
        className={fill}
        style={style}
      />
      {mode === "film" && !variant && (
        <video
          ref={film}
          src={`/assets/world/film/${id}.mp4`}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          style={style}
          onPlaying={() => setMoving(true)}
          className={cn(
            fill,
            "transition-opacity duration-700",
            moving ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      {mode === "live" && (
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            fill,
            "transition-opacity duration-700",
            moving ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </div>
  );
}
