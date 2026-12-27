import { firstName } from "./offer-letter";
import { CAREERS_EMAIL, CONTACT_EMAIL, SITE_NAME, SUPPORT_EMAIL } from "./seo";

/** The addresses a mail from /admin can come from. All of them end in the same mailbox. */
export const FROM = [
  "prajan@quietoralabs.in",
  CONTACT_EMAIL,
  CAREERS_EMAIL,
  SUPPORT_EMAIL,
] as const;
export type From = (typeof FROM)[number];

export interface SentMail {
  at: string;
  by: string;
  from: string;
  subject: string;
  text: string;
}

/** The mails that were sent to someone from /admin, the newest first. */
export function mailsOf(details: unknown): SentMail[] {
  const all = (details as { mails?: unknown } | null)?.mails;
  return Array.isArray(all) ? [...(all as SentMail[])].reverse() : [];
}

/** A greeting and a name to sign with. What stands between them is for the person who writes. */
export const blankMail = (name: string, about: string) => ({
  subject: about,
  text: `Hi ${firstName(name)},\n\n\n\nPrajan\n${SITE_NAME}`,
});
