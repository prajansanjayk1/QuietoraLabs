import { useRef, useEffect, useState } from "react";
import { Link, useRouteContext } from "@tanstack/react-router";
import { Menu, ArrowUpRight } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { NirataMark, NirataWord } from "@/components/nirata/NirataMark";
import { COMPANY_URL, NIRATA_URL } from "@/lib/site-host";
import { Wordmark } from "./Logo";
import { cn } from "@/lib/utils";

export const NAV = [
  { to: "/products", label: "Products" },
  { to: "/partners", label: "Partners" },
  { to: "/about", label: "About" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
] as const;

const NIRATA_NAV = [
  { to: "/products/nirata", label: "How it works" },
  { to: "/", hash: "parents", label: "Parents" },
  { to: "/products/nirata", hash: "pricing", label: "Pricing" },
  { to: "/guides", label: "Guides" },
  { to: "/download", label: "Download" },
  { to: "/contact", label: "Contact" },
] as const;

function NirataBrand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-navy">
      <NirataMark className="w-9" />
      <NirataWord className="w-[4.6rem]" />
    </span>
  );
}

export function SiteHeader() {
  const onNirata = useRouteContext({ from: "__root__", select: (c) => c.site === "nirata" });
  const [scrolled, setScrolled] = useState(false);
  // Over the film of the Nirata home page the bar has no ground of its own.
  const [clear, setClear] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [open, setOpen] = useState(false);
  const followed = useRef(false);
  const follow = () => {
    followed.current = true;
    setOpen(false);
  };
  useEffect(() => {
    let before = window.scrollY;
    const on = () => {
      const now = window.scrollY;
      setScrolled(now > 8);
      const film = document.querySelector('[data-header="light"]');
      setClear(!!film && film.getBoundingClientRect().bottom > 64);
      // Steps aside on the way down and returns on the way up.
      if (Math.abs(now - before) > 6 || now < 96) {
        setTucked(now > before && now > 96);
        before = now;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[translate,background-color,border-color] duration-300 ease-out focus-within:translate-y-0",
        scrolled && !clear
          ? "border-border/70 bg-background/95"
          : "border-transparent bg-transparent",
        tucked && !open && "-translate-y-full",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div
        className={cn(
          onNirata ? "nx-wrap" : "container-q",
          "flex h-16 items-center justify-between gap-6",
          clear && "[&_nav_a]:text-navy",
        )}
      >
        <Link
          to="/"
          aria-label={onNirata ? "Nirata home" : "Quietora Labs home"}
          className="flex items-center"
        >
          {onNirata ? <NirataBrand /> : <Wordmark />}
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {!onNirata && (
            <a
              href={NIRATA_URL}
              className="rounded-full px-3.5 py-2 text-sm text-charcoal/80 transition-colors hover:bg-secondary hover:text-navy"
            >
              Nirata
            </a>
          )}
          {(onNirata ? NIRATA_NAV : NAV).map((n) => (
            <Link
              key={n.label}
              to={n.to}
              {...("hash" in n ? { hash: n.hash } : {})}
              activeOptions={{ exact: true, includeHash: onNirata }}
              className={
                onNirata
                  ? "px-3.5 py-2 text-[0.95rem] text-charcoal/80 underline-offset-8 transition-colors hover:text-navy hover:underline"
                  : "rounded-full px-3.5 py-2 text-sm text-charcoal/80 transition-colors hover:bg-secondary hover:text-navy"
              }
              activeProps={{
                className: onNirata ? "text-navy underline" : "bg-secondary text-navy font-medium",
              }}
            >
              {n.label}
            </Link>
          ))}
          {onNirata && (
            <a
              href={COMPANY_URL}
              className="px-3.5 py-2 text-[0.95rem] text-charcoal/80 underline-offset-8 transition-colors hover:text-navy hover:underline"
            >
              Quietora Labs
            </a>
          )}
        </nav>
        <div className="hidden lg:block">
          <Button asChild size="sm" className={onNirata ? "rounded-md px-4" : "rounded-full px-4"}>
            {onNirata ? (
              <Link to="/download">Download</Link>
            ) : (
              <Link to="/waitlist">Join the waiting list</Link>
            )}
          </Button>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[86vw] max-w-sm bg-background"
            onCloseAutoFocus={(e) => {
              if (!followed.current) return;
              followed.current = false;
              const target = document.getElementById(window.location.hash.slice(1));
              if (!target) return;
              // Closing the menu cancels the router's scroll to the section, so do it again.
              e.preventDefault();
              requestAnimationFrame(() => target.scrollIntoView());
            }}
          >
            <SheetTitle className="sr-only">Site menu</SheetTitle>
            <SheetDescription className="sr-only">Navigate Quietora Labs pages</SheetDescription>
            <div className="mt-2">{onNirata ? <NirataBrand /> : <Wordmark />}</div>
            <nav aria-label="Mobile" className="mt-8 flex flex-col">
              {!onNirata && (
                <a
                  href={NIRATA_URL}
                  className="flex items-center justify-between border-b border-border py-4 font-display text-xl text-navy"
                >
                  Nirata
                  <ArrowUpRight className="h-4 w-4 opacity-40" />
                </a>
              )}
              {[{ to: "/", label: "Home" } as const, ...(onNirata ? NIRATA_NAV : NAV)].map((n) => (
                <Link
                  key={n.label}
                  to={n.to}
                  {...("hash" in n ? { hash: n.hash } : {})}
                  onClick={follow}
                  className="flex items-center justify-between border-b border-border py-4 font-display text-xl text-navy"
                  activeOptions={{ exact: true, includeHash: onNirata }}
                  activeProps={{ className: "text-ocean" }}
                >
                  {n.label}
                  <ArrowUpRight className="h-4 w-4 opacity-40" />
                </Link>
              ))}
              {onNirata && (
                <a
                  href={COMPANY_URL}
                  className="flex items-center justify-between border-b border-border py-4 font-display text-xl text-navy"
                >
                  Quietora Labs
                  <ArrowUpRight className="h-4 w-4 opacity-40" />
                </a>
              )}
            </nav>
            <Button asChild className="mt-8 w-full rounded-full" size="lg">
              {onNirata ? (
                <Link to="/download" onClick={follow}>
                  Download
                </Link>
              ) : (
                <Link to="/waitlist" onClick={follow}>
                  Join the waiting list
                </Link>
              )}
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
