import type { Status } from "@/components/site/primitives";

export type Category = "Productivity" | "Education" | "Healthcare tech";

export type PortfolioItem = {
  slug: string;
  name: string;
  to: "/products/nirata" | "/products/quietora-campus" | "/projects/medique";
  category: Category;
  status: Status;
  tagline: string;
  stage: string;
};

export const PORTFOLIO: PortfolioItem[] = [
  {
    slug: "focus",
    name: "Nirata",
    to: "/products/nirata",
    category: "Productivity",
    status: "In development",
    tagline: "A Windows app that closes distracting sites and apps while you work or study.",
    stage:
      "Version 0.10 runs. Next comes testing on ordinary laptops, with people from the waiting list.",
  },
  {
    slug: "campus",
    name: "Quietora Campus",
    to: "/products/quietora-campus",
    category: "Education",
    status: "Proposed",
    tagline: "Nirata for colleges and coaching centres, without watching individual students.",
    stage: "An idea we're discussing with institutions. No pilot has started.",
  },
  {
    slug: "medique",
    name: "Medique",
    to: "/projects/medique",
    category: "Healthcare tech",
    status: "Concept",
    tagline: "Early thinking about calmer software for health.",
    stage: "Questions and sketches. We may decide not to build it.",
  },
];
