import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Rows } from "@/components/nirata/sections";
import { PageHero } from "@/components/site/primitives";
import { listJobPostings, type JobPosting, DEFAULT_JOB_POSTINGS } from "@/lib/jobs.functions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/careers/")({
  head: () =>
    pageMeta(
      "Careers at Quietora Labs",
      "Join our independent software studio in India. We build focus, learning, and digital wellbeing products with high autonomy and calm craft.",
    ),
  component: CareersPage,
});

function CareersPage() {
  const getJobsFn = useServerFn(listJobPostings);
  const [jobs, setJobs] = useState<JobPosting[]>(DEFAULT_JOB_POSTINGS);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchJobs() {
      try {
        const data = await getJobsFn();
        if (active && data && data.length > 0) {
          setJobs(data);
        }
      } catch (err) {
        console.warn("Failed to load jobs list from server, using fallback:", err);
      }
    }
    fetchJobs();
    return () => {
      active = false;
    };
  }, []);

  const departments = [
    { key: "all", label: "All" },
    { key: "Core Desktop Engine", label: "Core Systems" },
    { key: "Design & Experience", label: "Design" },
    { key: "Web & Studio Platform", label: "Web Platform" },
    { key: "Quietora Product Lab", label: "Product Lab" },
    { key: "other", label: "Something else" },
  ];

  const filteredJobs = jobs.filter((job) => {
    if (departmentFilter === "other") return false;
    if (departmentFilter !== "all" && job.department !== departmentFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.summary.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const apply =
    "font-medium text-ocean underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <>
      <PageHero
        title="Build the quiet kind of software."
        lead="We're a small company making desktop software that people use to get their attention back. You'd own whole parts of it."
      />

      <section className="container-q pb-24">
        <Rows
          items={[
            {
              t: "Long stretches without meetings",
              d: "Few standups, decisions in writing, and time to finish a thought. We'd be odd people to sell focus otherwise.",
            },
            {
              t: "Work you can defend",
              d: "We don't earn from keeping people hooked or from their data, so you'll never be asked to build that.",
            },
            {
              t: "A real share in it",
              d: "Early team members get equity as well as pay, and can work from anywhere in India.",
            },
          ]}
        />
      </section>

      <section id="open-roles" className="scroll-mt-20 border-t border-navy/15 bg-mist">
        <div className="container-q py-24 md:py-32">
          <h2 className="text-4xl font-semibold leading-[1.04] text-navy md:text-6xl">
            Open roles
          </h2>
          <div className="mt-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div role="group" aria-label="Filter roles" className="flex flex-wrap gap-x-6">
              {departments.map((dep) => (
                <button
                  key={dep.key}
                  type="button"
                  aria-pressed={departmentFilter === dep.key}
                  onClick={() => setDepartmentFilter(dep.key)}
                  className={cn(
                    "cursor-pointer border-b-2 py-2 transition-colors",
                    departmentFilter === dep.key
                      ? "border-navy text-navy"
                      : "border-transparent text-muted-foreground hover:text-navy",
                  )}
                >
                  {dep.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              aria-label="Search roles"
              placeholder="Search roles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-lg border border-navy/25 bg-white px-4 md:w-60"
            />
          </div>

          <ul className="mt-10 border-t border-navy/20">
            {filteredJobs.map((job) => (
              <li key={job.id} className="border-b border-navy/20">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-8 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="block font-display text-2xl font-semibold tracking-tight text-navy md:text-3xl">
                        {job.title}
                      </span>
                      <span className="mt-2 block text-muted-foreground">
                        {[job.location, job.type, job.salary_range].filter(Boolean).join(", ")}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="text-3xl leading-none text-ocean transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="max-w-3xl space-y-8 pb-10 text-lg leading-relaxed text-muted-foreground">
                    <p>{job.description || job.summary}</p>
                    {(
                      [
                        ["What you'd do", job.responsibilities],
                        ["What we look for", job.requirements],
                        ["What you get", job.perks],
                      ] as const
                    ).map(
                      ([title, list]) =>
                        list &&
                        list.length > 0 && (
                          <div key={title}>
                            <h3 className="text-xl font-semibold text-navy">{title}</h3>
                            <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-navy/40">
                              {list.map((x) => (
                                <li key={x}>{x}</li>
                              ))}
                            </ul>
                          </div>
                        ),
                    )}
                    <Button asChild size="lg">
                      <Link to="/careers/apply" search={{ role: job.slug || job.id }}>
                        Apply for this role
                      </Link>
                    </Button>
                  </div>
                </details>
              </li>
            ))}
          </ul>
          {filteredJobs.length === 0 && departmentFilter !== "other" && (
            <p className="py-10 text-lg text-muted-foreground">No open role matches that.</p>
          )}

          <p className="mt-12 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Not in the list?{" "}
            <Link to="/careers/apply" search={{ role: "other" }} className={apply}>
              Tell us the job you&apos;d want
            </Link>
            , or{" "}
            <Link to="/careers/apply" search={{ role: "general" }} className={apply}>
              send a general application
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
