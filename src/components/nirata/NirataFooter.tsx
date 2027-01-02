import { Link, useRouterState } from "@tanstack/react-router";
import {
  BUSINESS_NAME,
  LEGAL_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  LINKEDIN_URL,
  WHATSAPP_URL,
} from "@/lib/seo";
import { COMPANY_URL } from "@/lib/site-host";
import { Night } from "./home/Sections";

const LINKS = [
  { to: "/products/nirata", label: "How it works" },
  { to: "/guides", label: "Guides" },
  { to: "/download", label: "Download" },
  { to: "/waitlist", label: "Waiting list" },
  { to: "/contact", label: "Contact" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/refunds", label: "Refunds" },
] as const;

export function NirataFooter() {
  const link = "underline-offset-4 hover:underline focus-visible:outline-mint";
  // Where the visitor is already downloading or signing up, don't ask again.
  const invite = useRouterState({
    select: (s) => /^\/(nirata|products\/nirata|guides(\/[^/]+)?)?\/?$/.test(s.location.pathname),
  });
  return (
    <footer className="bg-navy text-white">
      <Night invite={invite} />
      <div className="nx-wrap relative pb-10 pt-12">
        <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:items-end">
          <address className="not-italic">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={`${link} break-words font-display text-[1.7rem] font-semibold tracking-tight md:text-5xl`}
            >
              {CONTACT_EMAIL}
            </a>
            <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-lg text-white/85">
              <a href={CONTACT_PHONE_TEL} className={link}>
                {CONTACT_PHONE}
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={link}>
                LinkedIn
              </a>
            </p>
          </address>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-lg text-white/85 sm:grid-cols-3">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-white/20 pt-6 text-white/75 md:flex-row md:justify-between">
          <p>
            © 2026 {BUSINESS_NAME}, a business operated by {LEGAL_NAME}, India.{" "}
            <a href={COMPANY_URL} className={`${link} text-white`}>
              About the company
            </a>
          </p>
          <p>Nirata is in development and not on sale yet.</p>
        </div>
      </div>
    </footer>
  );
}
