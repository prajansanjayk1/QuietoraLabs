import { Link } from "@tanstack/react-router";
import { Wordmark } from "@/components/site/Logo";
import {
  BUSINESS_NAME,
  LINKEDIN_URL,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  WHATSAPP_URL,
} from "@/lib/seo";

const cols = [
  {
    title: "Products",
    links: [
      { to: "/products", label: "Everything we make" },
      { to: "/products/nirata", label: "Nirata" },
      { to: "/waitlist", label: "Nirata waiting list" },
      { to: "/products/quietora-campus", label: "Quietora Campus" },
    ],
  },
  {
    title: "Work",
    links: [
      { to: "/projects", label: "All projects" },
      { to: "/projects/medique", label: "Medique (concept)" },
      { to: "/partners", label: "Work with us" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/careers", label: "Careers" },
      { to: "/contact", label: "Contact" },
      { to: "/privacy", label: "Privacy" },
      { to: "/terms", label: "Terms" },
      { to: "/refunds", label: "Refunds & cancellations" },
    ],
  },
] as const;

export function NirataFooter() {
  const row =
    "block w-fit text-navy-foreground/80 underline-offset-4 hover:text-white hover:underline";
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="container-q grid gap-12 py-16 sm:grid-cols-2 md:py-24 lg:grid-cols-[1.8fr_repeat(3,1fr)]">
        <div>
          <Wordmark light />
          <address className="mt-7 space-y-2 not-italic">
            <a href={`mailto:${CONTACT_EMAIL}`} className={row}>
              {CONTACT_EMAIL}
            </a>
            <a href={CONTACT_PHONE_TEL} className={row}>
              {CONTACT_PHONE}
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={row}>
              WhatsApp
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={row}>
              LinkedIn
            </a>
          </address>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-base font-semibold tracking-normal">{c.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={row}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-q flex flex-col gap-2 border-t border-navy-foreground/15 py-7 text-sm text-navy-foreground/65 md:flex-row md:justify-between">
        <p>© 2026 {BUSINESS_NAME}, India</p>
        <p>Nirata is in development and not on sale yet.</p>
      </div>
    </footer>
  );
}
