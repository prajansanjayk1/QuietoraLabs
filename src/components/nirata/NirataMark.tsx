import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { NIRATA_LETTERS, NIRATA_MARK_VIEWBOX, NIRATA_PATHS, NIRATA_WORD_VIEWBOX } from "./shapes";

/** The Nirata symbol: two ridges, a path between them, and the sun it leads to. */
export function NirataMark({ className, title }: { className?: string; title?: string }) {
  const id = useId();
  const g = (name: string) => `${id}-${name}`;
  const fill = (name: string) => `url(#${g(name)})`;
  return (
    <svg
      viewBox={NIRATA_MARK_VIEWBOX}
      className={cn("block h-auto", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient
          id={g("arc")}
          gradientUnits="userSpaceOnUse"
          x1="250"
          y1="300"
          x2="579"
          y2="300"
        >
          <stop offset="0" stopColor="#034a6a" />
          <stop offset="1" stopColor="#087a94" />
        </linearGradient>
        <linearGradient
          id={g("sun")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="317"
          x2="0"
          y2="430"
        >
          <stop offset="0" stopColor="#55e0cc" />
          <stop offset="0.35" stopColor="#7be5d5" />
          <stop offset="0.8" stopColor="#edfaf8" />
        </linearGradient>
        <linearGradient
          id={g("back")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="384"
          x2="0"
          y2="432"
        >
          <stop offset="0" stopColor="#15809a" />
          <stop offset="1" stopColor="#93d2d5" />
        </linearGradient>
        <linearGradient
          id={g("left")}
          gradientUnits="userSpaceOnUse"
          x1="395"
          y1="410"
          x2="235"
          y2="608"
        >
          <stop offset="0" stopColor="#074e73" />
          <stop offset="0.45" stopColor="#0f6586" />
          <stop offset="1" stopColor="#23b7b5" />
        </linearGradient>
        <linearGradient
          id={g("right")}
          gradientUnits="userSpaceOnUse"
          x1="500"
          y1="545"
          x2="620"
          y2="372"
        >
          <stop offset="0" stopColor="#084466" />
          <stop offset="0.5" stopColor="#157b91" />
          <stop offset="1" stopColor="#34c9be" />
        </linearGradient>
        <linearGradient
          id={g("wedge")}
          gradientUnits="userSpaceOnUse"
          x1="418"
          y1="500"
          x2="362"
          y2="580"
        >
          <stop offset="0" stopColor="#5aaabd" />
          <stop offset="0.45" stopColor="#5aaabd" stopOpacity="0.4" />
          <stop offset="1" stopColor="#5aaabd" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={NIRATA_PATHS.arc} fill={fill("arc")} />
      <path d={NIRATA_PATHS.sun} fill={fill("sun")} />
      <path d={NIRATA_PATHS.back} fill={fill("back")} />
      <path d={NIRATA_PATHS.wedge} fill={fill("wedge")} />
      <path d={NIRATA_PATHS.left} fill={fill("left")} />
      <path d={NIRATA_PATHS.right} fill={fill("right")} />
    </svg>
  );
}

/** The Nirata name, in the logo's own lettering. Inherits the text colour. */
export function NirataWord({ className, arriving }: { className?: string; arriving?: boolean }) {
  return (
    <svg viewBox={NIRATA_WORD_VIEWBOX} className={cn("block h-auto", className)} aria-hidden>
      {NIRATA_LETTERS.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="currentColor"
          fillRule="evenodd"
          className={arriving ? "enter-letter" : undefined}
          style={arriving ? ({ "--d": `${i * 60}ms` } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  );
}

/** The two soft waves from the corners of the logo card. */
export function CornerWaves({ className }: { className?: string }) {
  const id = useId();
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      <svg viewBox="0 0 250 225" className="absolute left-0 top-0 w-[30vw] min-w-44 max-w-md">
        <defs>
          <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor="#d4e6f6" />
            <stop offset="1" stopColor="#86c3d6" />
          </linearGradient>
        </defs>
        <path d="M0 0H243C196 90 104 178 0 222Z" fill={`url(#${id}-a)`} opacity="0.7" />
      </svg>
      <svg viewBox="0 0 460 315" className="absolute bottom-0 right-0 w-[42vw] min-w-64 max-w-2xl">
        <defs>
          <linearGradient id={`${id}-b`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#8fd0df" />
            <stop offset="1" stopColor="#d9f4f2" />
          </linearGradient>
          <linearGradient id={`${id}-c`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2f93ba" />
            <stop offset="1" stopColor="#8ce6da" />
          </linearGradient>
        </defs>
        <path d="M0 315C170 235 232 52 460 0V315Z" fill={`url(#${id}-b)`} opacity="0.75" />
        <path d="M108 315C190 215 300 152 460 132V315Z" fill={`url(#${id}-c)`} opacity="0.8" />
      </svg>
    </div>
  );
}
