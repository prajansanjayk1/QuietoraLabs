import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ArrowUpRight } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Wordmark } from "./Logo";
import { cn } from "@/lib/utils";

export const NAV = [
  { to: "/nirata", label: "Nirata" },
  { to: "/products", label: "Products" },
  { to: "/partners", label: "Partners" },
  { to: "/about", label: "About" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let before = window.scrollY;
    const on = () => {
      const now = window.scrollY;
      setScrolled(now > 8);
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
        scrolled ? "border-border/70 bg-background/95" : "border-transparent bg-transparent",
        tucked && !open && "-translate-y-full",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="container-q flex h-16 items-center justify-between gap-6">
        <Link to="/" aria-label="Quietora Labs home" className="flex items-center">
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/products" }}
              className="rounded-full px-3.5 py-2 text-sm text-charcoal/80 transition-colors hover:bg-secondary hover:text-navy"
              activeProps={{ className: "bg-secondary text-navy font-medium" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block">
          <Button asChild size="sm" className="rounded-full px-4">
            <Link to="/products/nirata" hash="early-access">Join early access</Link>
          </Button>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[86vw] max-w-sm bg-background">
            <SheetTitle className="sr-only">Site menu</SheetTitle>
            <SheetDescription className="sr-only">Navigate Quietora Labs pages</SheetDescription>
            <div className="mt-2"><Wordmark /></div>
            <nav aria-label="Mobile" className="mt-8 flex flex-col">
              {[{ to: "/", label: "Home" }, ...NAV].map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-border py-4 font-display text-xl text-navy"
                  activeOptions={{ exact: n.to === "/" || n.to === "/products" }}
                  activeProps={{ className: "text-ocean" }}
                >
                  {n.label}
                  <ArrowUpRight className="h-4 w-4 opacity-40" />
                </Link>
              ))}
            </nav>
            <Button asChild className="mt-8 w-full rounded-full" size="lg">
              <Link to="/products/nirata" hash="early-access" onClick={() => setOpen(false)}>
                Join early access
              </Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
