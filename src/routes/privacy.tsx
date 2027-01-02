import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/primitives";
import {
  pageMeta,
  LEGAL_NAME,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  WHATSAPP_URL,
  companyCrumbs,
} from "@/lib/seo";
import {
  ShieldCheck,
  Lock,
  EyeOff,
  UserCheck,
  Phone,
  Mail,
  MessageCircle,
  FileText,
} from "lucide-react";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta(
      "Privacy Policy",
      "How Quietora Labs collects, uses and protects data from this website, the Nirata app, parent mode, payments, the waiting list and job applications.",
      { data: [companyCrumbs(["Privacy policy", "/privacy"])] },
    ),
  component: PrivacyPage,
});

function PrivacyPage() {
  const lastUpdated = "January 2, 2027";

  return (
    <>
      <PageHero
        crumbs={[{ label: "Legal" }, { label: "Privacy Policy" }]}
        eyebrow="Data Protection & Privacy · India"
        title="Privacy Policy"
        lead="Quietora Labs exists to give people their focus back. We treat your personal data with that exact same level of respect and restraint."
      />

      <article className="container-q max-w-4xl py-14 leading-relaxed text-charcoal">
        <div className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 font-mono">
              <ShieldCheck className="h-4 w-4 text-mint-contrast" /> DPDP Act & Global Standards
              Aligned
            </span>
            <span>•</span>
            <span>Effective: {lastUpdated}</span>
            <span>•</span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-medium text-navy">
              Quietora Labs (India)
            </span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            This Privacy Policy explains how <strong className="text-navy">Quietora Labs</strong>, a
            business operated by <strong className="text-navy">{LEGAL_NAME}</strong>{" "}
            (&ldquo;Quietora Labs&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;)
            collects, uses, protects, and discloses personal information obtained through our
            website (<span className="font-mono text-xs">quietoralabs.in</span>), early-access
            waitlist forms, institutional partnership inquiries, general contact channels, job
            application portals, and the Nirata app, including parent mode and payments for its
            plans.
          </p>
        </div>

        <div className="space-y-12">
          {/* Section 1: Core Principles */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">1.</span> Our Core Privacy Commitments
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-4">
                <EyeOff className="h-5 w-5 text-ocean" />
                <p className="mt-2 font-semibold text-navy">Zero Data Selling</p>
                <p className="mt-1 text-xs text-muted-foreground leading-normal">
                  We never sell, rent, or trade your personal information to data brokers or third
                  parties.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <Lock className="h-5 w-5 text-mint-contrast" />
                <p className="mt-2 font-semibold text-navy">Restricted Access</p>
                <p className="mt-1 text-xs text-muted-foreground leading-normal">
                  Protected by PostgreSQL Row Level Security; accessible only by authenticated
                  Quietora Labs operators.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <UserCheck className="h-5 w-5 text-ocean" />
                <p className="mt-2 font-semibold text-navy">No Ad Trackers</p>
                <p className="mt-1 text-xs text-muted-foreground leading-normal">
                  We run zero invasive behavioural advertising pixels or third-party tracking
                  cookies on this website.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Data Collected */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">2.</span> Categories of Personal Data We Collect
            </h2>
            <p>
              We collect information that you explicitly and voluntarily provide when interacting
              with our forms:
            </p>
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-semibold text-navy">A. Nirata waiting list</p>
                <p className="mt-1 text-muted-foreground">
                  Your name and email address, whether you are 18 or older or joining as a parent or
                  guardian, and the answers you choose to give about your work or studies, your
                  computer and browsers, what distracts you, what you have tried, what you want from
                  Nirata, the price, testing, and how you found us. We also keep your consent and
                  the time you joined. Only the name, email and age question must be answered.
                  Please don&apos;t join if you are under 18; ask a parent or guardian to do it with
                  their own details.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-semibold text-navy">B. Institutional Partnership Inquiries</p>
                <p className="mt-1 text-muted-foreground">
                  Your name, business email, institution or organisation name, partner type (e.g.
                  College, Bootcamp, Coaching Centre), estimated cohort size or focus interest,
                  message content, and consent.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-semibold text-navy">C. Career & Job Applications</p>
                <p className="mt-1 text-muted-foreground">
                  Your full name, email address, telephone/WhatsApp contact number, role applied
                  for, resume/CV link, portfolio/GitHub/LinkedIn profiles, location,
                  availability/notice period, and cover statement.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-semibold text-navy">D. General Inquiries & Media Contact</p>
                <p className="mt-1 text-muted-foreground">
                  Your name, email address, inquiry topic, organization (optional), and message
                  text.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">3.</span> The Nirata App
            </h2>
            <p>Nirata does most of its work on your own computer.</p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-charcoal/90">
              <li>
                <strong className="text-navy">Kept only on your computer:</strong> which app or
                website was in front and for how long, your sessions and what you wrote for them,
                how often something was blocked, and your tasks. You can switch recording off, leave
                out single sites, export it or delete it.
              </li>
              <li>
                <strong className="text-navy">Never recorded:</strong> what you type, your
                clipboard, pictures of your screen, messages, searches, page contents and passwords.
              </li>
              <li>
                <strong className="text-navy">Sent to us:</strong> your account email address, with
                Google sign-in also the name and picture Google passes on, the times you sign in,
                the version of the app, your plan, and your settings and blocklists only if you turn
                sync on.
              </li>
              <li>
                <strong className="text-navy">Read to block a website:</strong> while your browser
                is in front, Nirata reads the address bar to see whether the website is on your
                blocklist. It keeps only the name of the website, never the full address.
              </li>
              <li>
                <strong className="text-navy">The Nirata browser extension:</strong> if you add it,
                it reads the addresses of the pages you open, to close websites you blocked and to
                count the time spent on each. On YouTube it also reads the title, channel, category,
                keywords and description of a video when you allow only study videos. It passes
                website names and times to the Nirata app on the same computer, and the name of a
                channel whose video it kept closed, so that you can allow it. It sends nothing to us
                or to anyone else, and it has no advertising and no tracking. Removing the extension
                ends this.
              </li>
              <li>
                <strong className="text-navy">Logos of websites:</strong> for a website you used or
                blocked, Nirata may ask that website for its logo. The website then sees your
                internet address, as when you open it. You can switch this off under Settings,
                Privacy.
              </li>
              <li>
                <strong className="text-navy">If your school or college uses Nirata:</strong> it can
                ask that your class teacher is told when the app stops an adult website. This is off
                until you agree, and you can stop it at any time. We then receive the day and how
                many times it happened, never which website. Only you and your class teacher can see
                it, for 90 days.
              </li>
              <li>
                <strong className="text-navy">Microsoft Store:</strong> if you install Nirata from
                there, Microsoft handles the download and the updates under its own privacy
                statement.
              </li>
              <li>
                <strong className="text-navy">Tamper protection:</strong> the secret for your
                authenticator app is created and checked on your computer. We do not receive your
                codes.
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">4.</span> Parent Mode and Children&apos;s Data
            </h2>
            <p>
              Parent mode is set up by a parent or lawful guardian, who links a child&apos;s
              computer to the Nirata parent app. Under section 9 of the Digital Personal Data
              Protection Act, 2023, we process a child&apos;s data only with the verifiable consent
              of that parent or guardian. Consent is given by the parent when they create their
              account and link the computer. Children cannot turn parent mode on for themselves.
            </p>
            <p>
              When a computer is linked, these are sent to our servers so the parent app can show
              them:
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-charcoal/90">
              <li>
                the computer&apos;s name, its link to the parent&apos;s account, and whether it is
                online;
              </li>
              <li>the daily and per-app limits the parent sets;</li>
              <li>
                daily totals of time on the computer, focused time, and time per app or website;
              </li>
              <li>
                requests from the child to open a blocked app, and the parent&apos;s answer; and
              </li>
              <li>the weekly report made from those totals.</li>
            </ul>
            <p>
              We never send the parent what the child types, screenshots, messages, searches or page
              contents, because Nirata never records them. Children&apos;s data is used only to run
              parent mode for the linked parent. It is not used for advertising, sold, shared for
              marketing, or used to build a profile of the child.
            </p>
            <p>
              The parent can unlink the computer or delete the child&apos;s data at any time from
              the parent app, or by writing to us. When the child turns 18, they can ask us to
              delete their data.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">5.</span> Payments
            </h2>
            <p>
              Payments for Nirata plans are made through Cashfree Payments. Cashfree collects your
              payment details on its own page, under its own privacy policy. We receive the order
              reference, the amount, the plan, any discount code used, and whether the payment
              succeeded. We keep these payment records for as long as Indian tax and accounting law
              requires.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">6.</span> Service Providers
            </h2>
            <p>
              We use a small number of companies to run our services. Each receives only what it
              needs:
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-charcoal/90">
              <li>
                <strong className="text-navy">Supabase:</strong> our database and sign-in, which
                store account, sync, parent mode and form data.
              </li>
              <li>
                <strong className="text-navy">Vercel:</strong> hosting for this website.
              </li>
              <li>
                <strong className="text-navy">Cashfree Payments:</strong> payment processing in
                India.
              </li>
              <li>
                <strong className="text-navy">Resend:</strong> delivery of our emails.
              </li>
            </ul>
            <p>
              Some of these companies may store data outside India. We transfer data only as the
              Digital Personal Data Protection Act, 2023 allows.
            </p>
          </section>

          {/* Section 3: Purpose & Legal Basis */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">7.</span> Purposes and Legal Grounds for Processing
            </h2>
            <p>We process your personal information on the following legal bases:</p>
            <ul className="list-disc pl-6 space-y-2 text-sm text-charcoal/90">
              <li>
                <strong className="text-navy">Consent:</strong> When you check our explicit consent
                box, you authorise us to store your details to communicate with you regarding your
                inquiry, invite you to Nirata testing builds, or evaluate your job application.
              </li>
              <li>
                <strong className="text-navy">Pre-Contractual & Recruitment Evaluation:</strong> For
                career candidates, we process application details to evaluate qualifications, review
                portfolios, and conduct hiring discussions.
              </li>
              <li>
                <strong className="text-navy">Waiting list mail:</strong> After you join, we send
                one confirmation written from the options you picked, and later mail about Nirata
                builds. Resend, an email delivery company in the United States, delivers it and
                receives your name, address and the text of the mail. Reply &ldquo;remove&rdquo; to
                any of them and we delete your record.
              </li>
              <li>
                <strong className="text-navy">Legitimate Interests:</strong> To protect our website
                from spam, automated bots, and malicious payloads using client honeypots and
                server-side rate limits.
              </li>
            </ul>
          </section>

          {/* Section 4: Data Security */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">8.</span> Storage, Security & Access Controls
            </h2>
            <p>
              We implement comprehensive technical and operational security controls to safeguard
              your data:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-sm">
              <li>
                <strong className="text-navy">Row Level Security (RLS):</strong> Submissions are
                secured in PostgreSQL with strict Row Level Security policies. Public users cannot
                read database tables; only authenticated operators with an explicitly granted
                administrative role can access submissions.
              </li>
              <li>
                <strong className="text-navy">Encryption in Transit:</strong> All communications
                between your web browser and our servers occur exclusively over HTTPS (TLS 1.3).
              </li>
              <li>
                <strong className="text-navy">Service Role Isolation:</strong> Public forms write
                through server-side validated functions using isolated backend credentials, ensuring
                API keys are never exposed in browser bundles.
              </li>
            </ul>
          </section>

          {/* Section 5: Cookies & Local Storage */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">9.</span> Cookies & Browser Storage
            </h2>
            <p>This website does not use third-party tracking or advertising cookies.</p>
            <p className="text-sm">
              We use standard browser{" "}
              <code className="rounded bg-secondary px-1.5 py-0.5 text-xs text-navy font-mono">
                localStorage
              </code>{" "}
              solely for authenticating authorized studio operators on{" "}
              <Link to="/admin" className="text-ocean underline underline-offset-2">
                /admin
              </Link>
              . While you fill in the waiting list form, your answers are kept in{" "}
              <code className="rounded bg-secondary px-1.5 py-0.5 text-xs text-navy font-mono">
                sessionStorage
              </code>{" "}
              in that browser tab, and removed when you send them or close the tab.
            </p>
          </section>

          {/* Section 6: User Rights */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">10.</span> Your Rights under the Indian DPDP Act & Global
              Standards
            </h2>
            <p>
              Under the Digital Personal Data Protection Act (DPDP Act, 2023) and recognized privacy
              frameworks, you have the following rights:
            </p>
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-xl border border-border bg-card p-3.5">
                <p className="font-semibold text-navy">Right of Access & Confirmation</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Request a copy of the personal data we hold about you.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-3.5">
                <p className="font-semibold text-navy">Right to Correction & Erasure</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Request correction of inaccurate information, or deletion of your waitlist record,
                  your Nirata account and its data. Payment records are kept as the law requires.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-3.5">
                <p className="font-semibold text-navy">Right to Withdraw Consent</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Opt out of testing invitations or recruitment review at any time without penalty.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-3.5">
                <p className="font-semibold text-navy">Right of Grievance Redressal</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Directly reach out to our team to resolve any data privacy concern promptly.
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              To exercise any of these rights, simply submit a request through our{" "}
              <Link to="/contact" className="text-ocean underline underline-offset-2">
                contact form
              </Link>{" "}
              or reach out directly via telephone or WhatsApp.
            </p>
          </section>

          {/* Section 7: Contact & Grievance */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-navy">
              <span className="text-ocean">11.</span> Privacy Grievance & Operator Contact
            </h2>
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy, please
              contact our team:
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <Mail className="h-5 w-5 text-ocean shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Inquiries & Privacy</p>
                  <Link to="/contact" className="text-xs font-medium text-navy hover:underline">
                    Online Contact Form
                  </Link>
                </div>
              </div>
              <a
                href={CONTACT_PHONE_TEL}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-ocean transition-colors"
              >
                <Phone className="h-5 w-5 text-ocean shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Direct Telephone</p>
                  <p className="truncate text-xs font-medium text-navy">{CONTACT_PHONE}</p>
                </div>
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-mint transition-colors"
              >
                <MessageCircle className="h-5 w-5 text-mint-contrast shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">WhatsApp Chat</p>
                  <p className="truncate text-xs font-medium text-navy">{CONTACT_PHONE}</p>
                </div>
              </a>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
