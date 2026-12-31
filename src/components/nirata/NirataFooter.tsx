import { useId } from "react";
import { Link } from "@tanstack/react-router";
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
import { NirataWord } from "./NirataMark";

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

/** Evening in the country of the logo: the sun goes down behind the name, and the hills rise over it. */
function Dusk() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const hill = "absolute inset-x-0 bottom-0 h-full w-full";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f6fafe_0%,#cfe9ee_16%,#86cbd2_38%,#3593a6_62%,#0f5a78_85%)]" />
      <div className="dusk-sun absolute left-[62%] top-[24%] aspect-square w-[clamp(9rem,21vw,24rem)] rounded-full bg-[linear-gradient(180deg,#effcf9,#7be5d5)]" />
      <svg viewBox="0 0 1600 600" preserveAspectRatio="none" className={`${hill} dusk-far`}>
        <defs>
          <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4fa9b6" />
            <stop offset="1" stopColor="#2b8197" />
          </linearGradient>
        </defs>
        <path
          fill={paint("far")}
          d="M0 330C130 300 210 214 330 206C470 196 520 300 660 300C800 300 850 176 1010 170C1160 164 1230 286 1360 292C1460 296 1530 262 1600 236V700H0Z"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-[34%] flex justify-center text-white md:bottom-[30%]">
        <NirataWord className="dusk-word w-[88vw] max-w-[100rem]" />
      </div>
      <svg viewBox="0 0 1600 600" preserveAspectRatio="none" className={`${hill} dusk-near`}>
        <defs>
          <linearGradient id={`${id}-near`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#17778e" />
            <stop offset="0.5" stopColor="#0b4a69" />
            <stop offset="1" stopColor="#0c2441" />
          </linearGradient>
        </defs>
        <path
          fill={paint("near")}
          d="M0 392C120 352 240 350 380 398C520 446 620 470 760 440C930 404 1010 344 1180 350C1340 356 1450 410 1600 372V700H0Z"
        />
      </svg>
      <svg viewBox="0 0 1600 600" preserveAspectRatio="none" className={hill}>
        <path
          fill="#0c2441"
          d="M0 520C180 470 330 452 520 478C740 508 860 540 1060 510C1260 480 1420 452 1600 484V600H0Z"
        />
      </svg>
    </div>
  );
}

export function NirataFooter() {
  const link = "underline-offset-4 hover:underline focus-visible:outline-mint";
  return (
    <footer className="bg-navy text-white">
      <div className="relative h-[clamp(20rem,46vw,54rem)] overflow-hidden">
        <Dusk />
      </div>
      <div className="container-q relative pb-10 pt-2">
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
