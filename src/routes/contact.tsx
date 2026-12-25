import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { LeadForm } from "@/components/site/LeadForm";
import { PageHero } from "@/components/site/primitives";
import { CONTACT_TYPES } from "@/lib/lead-schema";
import {
  BILLING_EMAIL,
  BUSINESS_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  LINKEDIN_URL,
  SUPPORT_EMAIL,
  WHATSAPP_URL,
  pageMeta,
} from "@/lib/seo";

const search = z.object({ type: z.enum(CONTACT_TYPES).optional().catch(undefined) });

export const Route = createFileRoute("/contact")({
  validateSearch: (s) => search.parse(s),
  head: () =>
    pageMeta(
      "Contact Quietora Labs",
      "Email, phone, WhatsApp and a form. A person reads every message.",
    ),
  component: Contact,
});

const MAILS = [
  [CONTACT_EMAIL, "for anything"],
  [SUPPORT_EMAIL, "for help with a product"],
  [BILLING_EMAIL, "for payments and refunds"],
] as const;

function Contact() {
  const { type } = Route.useSearch();
  return (
    <>
      <PageHero title="Say hello." lead="A person reads every message and writes back." />
      <section className="container-q grid gap-16 pb-28 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
        <address className="space-y-9 text-lg not-italic">
          <div>
            <h2 className="text-xl font-semibold text-navy">{BUSINESS_NAME}</h2>
            <ul className="mt-3 space-y-2">
              {MAILS.map(([mail, use]) => (
                <li key={mail}>
                  <a
                    href={`mailto:${mail}`}
                    className="break-words text-ocean underline-offset-4 hover:underline"
                  >
                    {mail}
                  </a>{" "}
                  <span className="text-muted-foreground">{use}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-navy">Phone</h2>
            <p className="mt-3">
              <a href={CONTACT_PHONE_TEL} className="text-ocean underline-offset-4 hover:underline">
                {CONTACT_PHONE}
              </a>
              <span className="text-muted-foreground">, also on </span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ocean underline-offset-4 hover:underline"
              >
                WhatsApp
              </a>
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-navy">Elsewhere</h2>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ocean underline-offset-4 hover:underline"
                >
                  Quietora Labs on LinkedIn
                </a>
              </li>
              <li>
                <Link to="/waitlist" className="text-ocean underline-offset-4 hover:underline">
                  The Nirata waiting list
                </Link>
              </li>
              <li>
                <Link
                  to="/products/quietora-campus"
                  hash="pilot-interest"
                  className="text-ocean underline-offset-4 hover:underline"
                >
                  A Campus pilot at your college
                </Link>
              </li>
            </ul>
          </div>
        </address>
        <LeadForm
          key={type ?? "none"}
          kind="contact"
          submitLabel="Send"
          initial={type ? { enquiryType: type } : undefined}
          fields={[
            {
              name: "enquiryType",
              label: "What is it about?",
              required: true,
              options: CONTACT_TYPES,
            },
            { name: "organization", label: "Organisation" },
            { name: "message", label: "Message", required: true },
          ]}
        />
      </section>
    </>
  );
}
