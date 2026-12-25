import { Link } from "@tanstack/react-router";
import type { PortfolioItem } from "@/lib/portfolio";

export function ProductList({ items }: { items: readonly PortfolioItem[] }) {
  return (
    <ul className="border-t border-navy/20">
      {items.map((p) => (
        <li key={p.slug} className="border-b border-navy/20">
          <Link
            to={p.to}
            className="group grid gap-x-12 gap-y-3 py-9 md:grid-cols-[4fr_5fr_3fr] md:py-12"
          >
            <span className="font-display text-3xl font-semibold tracking-tight text-navy underline-offset-8 group-hover:underline md:text-4xl">
              {p.name}
            </span>
            <span className="text-lg leading-relaxed text-charcoal">{p.tagline}</span>
            <span className="text-muted-foreground">
              <span className="block font-medium text-ocean">{p.status}</span>
              {p.stage}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
