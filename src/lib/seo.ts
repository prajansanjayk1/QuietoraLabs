export const SITE_NAME = "Quietora Labs";
export const BUSINESS_NAME = "Quietora Labs";
/** The name on the Cashfree account. Cashfree looks for it on the homepage and policy pages. */
export const LEGAL_NAME = "Prajan Sanjay K";
export const LINKEDIN_URL = "https://www.linkedin.com/company/quietoralabs/";
export const CONTACT_EMAIL = "hello@quietoralabs.in";
export const SUPPORT_EMAIL = "support@quietoralabs.in";
export const BILLING_EMAIL = "billing@quietoralabs.in";
export const CAREERS_EMAIL = "careers@quietoralabs.in";
export const CONTACT_PHONE = "+91 7603933715";
export const CONTACT_PHONE_TEL = "tel:+917603933715";
export const WHATSAPP_URL = "https://wa.me/917603933715";

export function pageMeta(title: string, description: string) {
  const full = title.includes("Quietora Labs") ? title : `${title} | Quietora Labs`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:image", content: "https://quietoralabs.in/assets/nirata-card.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: full },
      { name: "twitter:description", content: description },
    ],
  };
}
