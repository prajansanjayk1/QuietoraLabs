import { COMPANY_URL, NIRATA_URL } from "@/lib/site-host";
import type { Guide } from "@/lib/guides";
import { PLANS, WINDOWS } from "@/lib/nirata-offer";

export const SITE_NAME = "Quietora Labs";
export const BUSINESS_NAME = "Quietora Labs";
/** The name on the Cashfree account. Cashfree looks for it on the homepage and policy pages. */
export const LEGAL_NAME = "Prajan Sanjay K";
export const LINKEDIN_URL = "https://www.linkedin.com/company/quietoralabs/";
export const INSTAGRAM_URL = "https://www.instagram.com/quietoralabs/";
export const CONTACT_EMAIL = "hello@quietoralabs.in";
export const SUPPORT_EMAIL = "support@quietoralabs.in";
export const BILLING_EMAIL = "billing@quietoralabs.in";
export const CAREERS_EMAIL = "careers@quietoralabs.in";
export const CONTACT_PHONE = "+91 7603933715";
export const CONTACT_PHONE_TEL = "tel:+917603933715";
export const WHATSAPP_URL = "https://wa.me/917603933715";

const COMPANY_CARD = { url: `${COMPANY_URL}/assets/quietora-card.jpg`, alt: "Quietora Labs" };
const NIRATA_CARD = {
  url: `${COMPANY_URL}/assets/nirata-card.jpg`,
  alt: "Nirata by Quietora Labs: immerse yourself in what matters",
};

type Meta = Record<string, unknown>;

/** One block of structured data, in the form the router writes as JSON-LD in the page head. */
export const ld = (data: Record<string, unknown>): Meta => ({
  "script:ld+json": { "@context": "https://schema.org", ...data },
});

/**
 * Title, description, social cards and structured data for one page.
 * `brand: "nirata"` ends the title with Nirata and uses the Nirata card. `bare` leaves the name out.
 */
export function pageMeta(
  title: string,
  description: string,
  opts: { brand?: "nirata"; bare?: boolean; data?: Meta[]; noindex?: boolean } = {},
) {
  const nirata = opts.brand === "nirata";
  const brand = nirata ? "Nirata" : "Quietora Labs";
  const full = opts.bare || title.includes(brand) ? title : `${title} | ${brand}`;
  const card = nirata ? NIRATA_CARD : COMPANY_CARD;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: nirata ? "Nirata" : SITE_NAME },
      { property: "og:image", content: card.url },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: card.alt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: card.url },
      ...(opts.noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
      ...(opts.data ?? []),
    ],
  };
}

const ORG_ID = `${COMPANY_URL}/#organization`;

/** Who we are. Every page carries it. */
export const organizationLd = ld({
  "@type": "Organization",
  "@id": ORG_ID,
  name: BUSINESS_NAME,
  alternateName: ["Quietora", "QuietoraLabs"],
  url: `${COMPANY_URL}/`,
  logo: `${COMPANY_URL}/assets/quietora-logo.png`,
  image: COMPANY_CARD.url,
  description:
    "An independent software product studio in India building focus, learning and digital wellbeing products, including the Nirata focus app.",
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE,
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  areaServed: "IN",
  sameAs: [LINKEDIN_URL, INSTAGRAM_URL],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      telephone: CONTACT_PHONE,
      areaServed: "IN",
      availableLanguage: "en",
    },
  ],
  brand: { "@type": "Brand", name: "Nirata", url: `${NIRATA_URL}/` },
});

export const websiteLd = (site: "company" | "nirata") => {
  const url = site === "nirata" ? NIRATA_URL : COMPANY_URL;
  return ld({
    "@type": "WebSite",
    "@id": `${url}/#website`,
    name: site === "nirata" ? "Nirata" : BUSINESS_NAME,
    // Second choices for the site name in Google, best first.
    alternateName:
      site === "nirata"
        ? ["Nirata by Quietora Labs", "nirata.quietoralabs.in"]
        : ["Quietora", "QuietoraLabs", "quietoralabs.in"],
    url: `${url}/`,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  });
};

/** Nirata as software, with the two yearly plans in rupees. No ratings: there are none to show yet. */
export const nirataAppLd = ld({
  "@type": "SoftwareApplication",
  "@id": `${NIRATA_URL}/#app`,
  name: "Nirata",
  url: `${NIRATA_URL}/`,
  description:
    "A focus app for students that blocks distracting websites and apps during study sessions, with schedules, Strict mode, tamper protection and a parent mode run from the parent's phone.",
  applicationCategory: "EducationalApplication",
  applicationSubCategory: "Focus app and website blocker",
  operatingSystem: "Windows 10, Windows 11",
  softwareRequirements: WINDOWS.needs.join(". "),
  image: NIRATA_CARD.url,
  screenshot: [
    `${COMPANY_URL}/assets/app/blocks.webp`,
    `${COMPANY_URL}/assets/app/protect.webp`,
    `${COMPANY_URL}/assets/app/stats.webp`,
  ],
  inLanguage: "en-IN",
  publisher: { "@id": ORG_ID },
  offers: PLANS.map((p) => ({
    "@type": "Offer",
    name: `${p.name} plan, one year`,
    price: String(p.price),
    priceCurrency: "INR",
    url: `${NIRATA_URL}/products/nirata#pricing`,
    eligibleRegion: { "@type": "Country", name: "IN" },
  })),
});

/** One guide, as an article written by the company. */
export const guideLd = (g: Guide) =>
  ld({
    "@type": "Article",
    headline: g.h1,
    description: g.description,
    image: NIRATA_CARD.url,
    datePublished: g.published,
    dateModified: g.checked,
    inLanguage: "en-IN",
    mainEntityOfPage: `${NIRATA_URL}/guides/${g.slug}`,
    author: { "@type": "Organization", "@id": ORG_ID, name: BUSINESS_NAME, url: `${COMPANY_URL}/` },
    publisher: { "@id": ORG_ID },
  });

/** Questions and answers that are shown on the page itself. */
export const faqLd = (items: { q: string; a: string }[]) =>
  ld({
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  });

const crumbs = (home: [string, string], base: string, trail: [string, string][]) =>
  ld({
    "@type": "BreadcrumbList",
    itemListElement: [home, ...trail.map(([n, p]): [string, string] => [n, `${base}${p}`])].map(
      ([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item }),
    ),
  });

/** Breadcrumbs for a company page: companyCrumbs(["Products", "/products"], …). */
export const companyCrumbs = (...trail: [string, string][]) =>
  crumbs(["Quietora Labs", `${COMPANY_URL}/`], COMPANY_URL, trail);

/** Breadcrumbs for a Nirata page. */
export const nirataCrumbs = (...trail: [string, string][]) =>
  crumbs(["Nirata", `${NIRATA_URL}/`], NIRATA_URL, trail);
