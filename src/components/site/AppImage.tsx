import { cn } from "@/lib/utils";

/** Pictures of the real app, taken from the development version with made-up use. */
const WIDE = /^(world|scene)-/;

export function AppImage({
  name,
  alt,
  className,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  eager,
}: {
  name: string;
  alt: string;
  className?: string | undefined;
  sizes?: string;
  eager?: boolean | undefined;
}) {
  const [small, large] = name.startsWith("scene-") ? [960, 1920] : [800, 1600];
  return (
    <img
      src={`/assets/app/${name}.webp`}
      srcSet={`/assets/app/${name}-s.webp ${small}w, /assets/app/${name}.webp ${large}w`}
      sizes={sizes}
      width={large}
      height={WIDE.test(name) ? (large * 9) / 16 : (large * 5) / 8}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("block h-auto w-full", className)}
    />
  );
}

/** The same, as a window on a desk. */
export function AppWindow({ className, ...image }: Parameters<typeof AppImage>[0]) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[10px] shadow-[0_0_0_1px_rgb(12_36_65/0.1),0_24px_60px_-28px_rgb(12_36_65/0.45)]",
        className,
      )}
    >
      <AppImage {...image} />
    </div>
  );
}
