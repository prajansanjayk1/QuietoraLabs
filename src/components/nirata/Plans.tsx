import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DISCOUNT_NOTE, PLANS } from "@/lib/nirata-offer";
import { cn } from "@/lib/utils";

/** The two plans side by side. The parent plan is the dark one. */
export function Plans({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="grid gap-5 md:grid-cols-2">
        {PLANS.map((p) => {
          const dark = p.id === "parent";
          return (
            <article
              key={p.id}
              className={cn(
                "relative flex flex-col overflow-hidden rounded-3xl p-7 md:p-10",
                dark
                  ? "bg-navy text-white shadow-lift"
                  : "border border-navy/15 bg-white text-navy shadow-soft",
              )}
            >
              {dark && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-mint/25 blur-3xl"
                />
              )}
              <div className="relative flex items-baseline justify-between gap-4">
                <h3 className="text-2xl font-semibold">{p.name}</h3>
                <span className={cn("eyebrow", dark ? "text-mint" : "text-ocean")}>
                  {p.later ? "Coming later" : "Personal"}
                </span>
              </div>
              <p
                className={cn(
                  "relative mt-2 text-lg",
                  dark ? "text-white/80" : "text-muted-foreground",
                )}
              >
                {p.lead}
              </p>
              <p className="relative mt-8 flex items-baseline gap-2">
                <span className="font-display text-7xl font-semibold tracking-[-0.05em] md:text-8xl">
                  ₹{p.price}
                </span>
                <span className={cn("text-xl", dark ? "text-white/80" : "text-muted-foreground")}>
                  {p.per}
                </span>
              </p>
              <p
                className={cn(
                  "relative mt-3 min-h-[3.5rem] text-base",
                  dark ? "text-mint" : "text-muted-foreground",
                )}
              >
                {p.later ?? p.trial ?? `About ${Math.round((p.price / 365) * 100)} paise a day.`}
              </p>
              <ul className="relative mt-6 flex-1 space-y-3">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-3 text-[1.05rem] leading-snug">
                    <Check
                      aria-hidden
                      className={cn("mt-0.5 size-5 shrink-0", dark ? "text-mint" : "text-ocean")}
                    />
                    <span className={dark ? "text-white/90" : "text-navy/85"}>{pt}</span>
                  </li>
                ))}
              </ul>
              <Button
                size="lg"
                variant={dark ? "mint" : "default"}
                disabled
                className="relative mt-9 w-full"
              >
                {p.later ? "Not available yet" : "Online payment opens soon"}
              </Button>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-base text-muted-foreground">
        {DISCOUNT_NOTE} We aren&apos;t taking payments yet.{" "}
        <Link to="/waitlist" className="text-ocean underline underline-offset-4">
          Join the waiting list
        </Link>{" "}
        and we&apos;ll write to you when it opens.
      </p>
    </div>
  );
}
