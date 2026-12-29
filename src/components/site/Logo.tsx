import { cn } from "@/lib/utils";

/** Official Quietora Labs Q Mark symbol */
export function QMark({ className, title = "Quietora Labs" }: { className?: string; title?: string }) {
  return (
    <img
      src="/assets/quietora-mark.webp"
      srcSet="/assets/quietora-mark-128.webp 128w, /assets/quietora-mark.webp 440w"
      sizes="(min-width: 640px) 160px, 128px"
      width={440}
      height={410}
      alt={title}
      className={cn("inline-block object-contain", className)}
      loading="eager"
      decoding="async"
    />
  );
}

/** Official Quietora Labs Brand Wordmark */
export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <QMark className="h-8 w-8 shrink-0 drop-shadow-xs" />
      <span
        className={cn(
          "font-display text-[1.2rem] font-semibold tracking-tight",
          light ? "text-navy-foreground" : "text-navy",
        )}
      >
        Quietora<span className={cn("font-medium ml-1", light ? "text-mint" : "text-ocean")}>Labs</span>
      </span>
    </span>
  );
}

/** Official Full Quietora Labs Logo */
export function FullLogo({ className, alt = "Quietora Labs" }: { className?: string; alt?: string }) {
  return (
    <img
      src="/assets/quietora-logo-trans.png"
      alt={alt}
      className={cn("h-auto max-w-full object-contain", className)}
    />
  );
}
