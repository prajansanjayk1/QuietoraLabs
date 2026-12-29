import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/primitives";
import {
  pageMeta,
  BUSINESS_NAME,
  LEGAL_NAME,
  BILLING_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  companyCrumbs,
} from "@/lib/seo";

export const Route = createFileRoute("/refunds")({
  head: () =>
    pageMeta(
      "Refunds & Cancellations",
      "How refunds and cancellations work for paid Quietora Labs software plans.",
      { data: [companyCrumbs(["Refunds and cancellations", "/refunds"])] },
    ),
  component: RefundsPage,
});

const h2 = "text-2xl font-semibold tracking-tight text-navy";

function RefundsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Legal" }, { label: "Refunds & Cancellations" }]}
        eyebrow="Legal · India"
        title="Refunds & Cancellations"
        lead={`This policy covers payments made to ${BUSINESS_NAME}, a business operated by ${LEGAL_NAME}, for its software plans.`}
      />
      <article className="container-q max-w-4xl space-y-10 py-14 leading-relaxed text-charcoal">
        <section className="space-y-4">
          <h2 className={h2}>Nirata plans</h2>
          <p>
            Nirata has two yearly plans: Student at ₹299 a year and Parent at ₹499 a year. The
            Parent plan starts with 7 free days, counted from when the first computer is linked, and
            we do not charge you automatically when they end. Everything below applies to both
            plans.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className={h2}>Refunds</h2>
          <p>
            You can ask for a full refund within 7 days of your payment. After 7 days a payment is
            not refundable, unless you were charged twice, charged by mistake, or the law gives you
            a further right to a refund. If you used a discount code, the refund is the amount you
            actually paid.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className={h2}>How to ask</h2>
          <p>
            Email{" "}
            <a href={`mailto:${BILLING_EMAIL}`} className="text-ocean underline underline-offset-2">
              {BILLING_EMAIL}
            </a>{" "}
            from the address on your account, with the payment date and the payment or order
            reference. You can also call{" "}
            <a href={CONTACT_PHONE_TEL} className="text-ocean underline underline-offset-2">
              {CONTACT_PHONE}
            </a>
            . Never send your card number, UPI PIN or a one-time code.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className={h2}>When the money arrives</h2>
          <p>
            Approved refunds go back to the original payment method. Your bank or UPI provider
            usually shows the money within 5 to 7 working days after we approve the refund. The paid
            plan ends when the refund is made.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className={h2}>Cancellations</h2>
          <p>
            Each payment covers one plan period and does not renew by itself, so there is no
            subscription to cancel. To cancel a plan you have just bought, ask for a refund within 7
            days.
          </p>
        </section>
        <section className="space-y-4">
          <h2 className={h2}>Delivery</h2>
          <p>
            Our products are software. Nothing is shipped: a paid plan is switched on in your
            account after the payment is confirmed. If it is not, contact us and we will switch it
            on or refund you.
          </p>
        </section>
        <p className="text-sm text-muted-foreground">
          See also our{" "}
          <Link to="/terms" className="text-ocean hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="text-ocean hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </article>
    </>
  );
}
