import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CornerWaves } from "@/components/nirata/NirataMark";
import { AppImage } from "@/components/site/AppImage";

/** A picture that opens to the full width as it is scrolled into view. */
export function WideScene({
  name,
  alt,
  caption,
  eager,
}: {
  name: string;
  alt: string;
  caption: string;
  eager?: boolean;
}) {
  return (
    <figure className="overflow-hidden">
      <div className="open-wide mx-auto aspect-[4/5] max-h-[92vh] w-full overflow-hidden sm:aspect-[16/9]">
        <AppImage
          name={name}
          alt={alt}
          sizes="100vw"
          eager={eager}
          className="h-full object-cover"
        />
      </div>
      <figcaption className="container-q pt-4 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

/** Rows of a statement and what it means. */
export function Rows({ items }: { items: readonly { t: string; d: ReactNode }[] }) {
  return (
    <dl className="border-t border-navy/20">
      {items.map((i) => (
        <div
          key={i.t}
          className="grid gap-2 border-b border-navy/20 py-7 md:grid-cols-[5fr_7fr] md:gap-12 md:py-9"
        >
          <dt className="font-display text-xl font-semibold tracking-tight text-navy md:text-2xl">
            {i.t}
          </dt>
          <dd className="max-w-xl text-lg leading-relaxed text-muted-foreground">{i.d}</dd>
        </div>
      ))}
    </dl>
  );
}

export function JoinWaitlist() {
  return (
    <section id="early-access" className="relative overflow-hidden bg-[#f6fafe]">
      <CornerWaves />
      <div className="container-q relative py-28 md:py-44">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-navy md:text-7xl">
          Get it before everyone else.
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
          The waiting list has a few questions about your laptop and your distractions. They take
          about two minutes, and they decide who gets the first builds.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link to="/waitlist">Join the waiting list</Link>
        </Button>
      </div>
    </section>
  );
}
