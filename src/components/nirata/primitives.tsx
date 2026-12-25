import type { ReactNode } from "react";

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
