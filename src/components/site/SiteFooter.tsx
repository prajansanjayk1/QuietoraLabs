import { Link } from "@tanstack/react-router";
import { Linkedin, Mail, Phone, MessageCircle } from "lucide-react";
import { Wordmark } from "./Logo";
import { NIRATA_URL } from "@/lib/site-host";
import { BUSINESS_NAME, LEGAL_NAME, LINKEDIN_URL, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, WHATSAPP_URL } from "@/lib/seo";

const cols = [
  {
    title: "Products",
    links: [
      { to: "/products", label: "Overview" },
      { href: NIRATA_URL, label: "Nirata" },
      { href: `${NIRATA_URL}/guides`, label: "Blocking guides" },
      { to: "/waitlist", label: "Nirata waiting list" },
      { to: "/products/quietora-campus", label: "Quietora Campus" },
    ],
  },
  {
    title: "Work",
    links: [
      { to: "/projects", label: "All projects" },
      { to: "/projects/medique", label: "Medique (concept)" },
      { to: "/partners", label: "Partner with us" },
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

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy text-navy-foreground">
      <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
      <div className="container-q relative grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Wordmark light />
          <p className="mt-5 text-sm leading-relaxed text-navy-foreground/65">
            An independent software product studio in India, building technology that gives people their focus back.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 px-3.5 py-1.5 text-xs text-navy-foreground/80 hover:border-mint hover:text-mint transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" /> LinkedIn
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/20 px-3.5 py-1.5 text-xs text-navy-foreground/80 hover:border-mint hover:text-mint transition-colors"
            >
              <Mail className="h-3.5 w-3.5" /> {CONTACT_EMAIL}
            </a>
            <a
              href={CONTACT_PHONE_TEL}
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/20 px-3.5 py-1.5 text-xs text-navy-foreground/80 hover:border-mint hover:text-mint transition-colors"
            >
              <Phone className="h-3.5 w-3.5" /> {CONTACT_PHONE}
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/20 px-3.5 py-1.5 text-xs text-navy-foreground/80 hover:border-mint hover:text-mint transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="eyebrow text-mint">{c.title}</p>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.label}>
                  {"href" in l ? (
                    <a href={l.href} className="text-sm text-navy-foreground/75 hover:text-navy-foreground">
                      {l.label}
                    </a>
                  ) : (
                    <Link to={l.to} className="text-sm text-navy-foreground/75 hover:text-navy-foreground">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-q relative flex flex-col gap-2 border-t border-navy-foreground/10 py-6 text-xs text-navy-foreground/50 md:flex-row md:justify-between">
        <p>© 2026 {BUSINESS_NAME}, a business operated by {LEGAL_NAME}. Made in India.</p>
        <p>Nirata is in development and not on sale yet. Our other projects are proposals and concepts.</p>
      </div>
    </footer>
  );
}
