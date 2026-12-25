import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setVisible(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as never}
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn("reveal", className)}
    >
      {children}
    </Tag>
  );
}

export type Status = "In development" | "Proposed" | "Concept" | "Exploration";

export function SectionHeading({
  title,
  lead,
  className,
}: {
  title: ReactNode;
  lead?: ReactNode | undefined;
  className?: string | undefined;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h2 className="text-3xl font-semibold leading-[1.06] text-navy md:text-5xl">{title}</h2>
      {lead && (
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{lead}</p>
      )}
    </div>
  );
}

export function PageHero({
  title,
  lead,
  children,
  aside,
}: {
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="container-q grid gap-12 pb-16 pt-14 md:pb-24 md:pt-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
      <div className={aside ? undefined : "lg:col-span-2"}>
        <h1 className="max-w-4xl text-[2.6rem] font-semibold leading-[1.02] text-navy md:text-7xl">
          {title}
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          {lead}
        </p>
        {children && (
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
        )}
      </div>
      {aside && <div>{aside}</div>}
    </section>
  );
}
