import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUIDES } from "@/lib/guides";
import { canonicalUrl } from "@/lib/site-host";

describe("guides", () => {
  const map = readFileSync("public/sitemap-nirata.xml", "utf8");
  it.each(GUIDES.map((g) => [g.slug, g] as const))("%s is ready for search", (slug, g) => {
    expect(g.title.length).toBeLessThanOrEqual(60);
    expect(g.description.length).toBeLessThanOrEqual(160);
    expect(map).toContain(`<loc>https://nirata.quietoralabs.in/guides/${slug}</loc>`);
    expect(new Set(g.sections.map((s) => s.id)).size).toBe(g.sections.length);
  });
  it("belong to the Nirata address, wherever they are opened", () => {
    expect(canonicalUrl("/guides/", "company")).toBe("https://nirata.quietoralabs.in/guides");
    expect(canonicalUrl("/guidesx", "company")).toBe("https://quietoralabs.in/guidesx");
  });
});
