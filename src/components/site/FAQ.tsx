export function FAQ({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-navy/20">
      {items.map((it) => (
        <details key={it.q} name="faq" className="group border-b border-navy/20">
          <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-6 font-display text-xl font-medium tracking-tight text-navy [&::-webkit-details-marker]:hidden">
            {it.q}
            <span
              aria-hidden
              className="text-2xl font-normal leading-none text-ocean transition-transform duration-300 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="max-w-2xl pb-7 text-lg leading-relaxed text-muted-foreground">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
