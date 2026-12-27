import { firstName, longDay, payText, type Letter } from "./offer-letter";
import { BUSINESS_NAME, CONTACT_PHONE } from "./seo";

/*
 * The mails around an offer. Plain text like all our mail, because the domain is young and plain
 * notes from a person reach the inbox. Every one of them can be changed before it is sent.
 */

export type Mail = { subject: string; text: string };
export type Decision = "accepted" | "declined" | "withdrawn";

const compose = (l: Letter, subject: string, ...p: string[]): Mail => ({
  subject,
  text: [`Hi ${firstName(l.name)},`, ...p, `${l.signer}\n${l.title}\n${BUSINESS_NAME}`].join(
    "\n\n",
  ),
});
const thing = (l: Letter) =>
  ({ job: "job", internship: "internship", contract: "contract" })[l.kind];

export const offerMail = (l: Letter) =>
  compose(
    l,
    `Your offer from ${BUSINESS_NAME}: ${l.role}`,
    `We would like you to join ${BUSINESS_NAME} as ${l.role}. Your offer letter is attached as a PDF.`,
    `Start: ${longDay(l.start)}\n${l.kind === "job" ? "Salary" : l.kind === "internship" ? "Stipend" : "Fee"}: ${payText(l)}\nPlace: ${l.place}`,
    `Please read the letter in full. To accept, reply to this mail by ${longDay(l.replyBy)} and write “I accept”.`,
    `If you have a question first, reply here or call me on ${CONTACT_PHONE}.`,
  );

export const reminderMail = (l: Letter) =>
  compose(
    l,
    `Your offer from ${BUSINESS_NAME} is open until ${longDay(l.replyBy)}`,
    `This is a short reminder that we need your answer to our offer (${l.role}) by ${longDay(l.replyBy)}. The letter is attached to my earlier mail.`,
    `To accept, reply with “I accept”. If you need more time or have a question, just tell me. If you have answered already, you can ignore this.`,
  );

export function statusMail(l: Letter, to: Decision): Mail {
  if (to === "accepted")
    return compose(
      l,
      `Welcome to ${BUSINESS_NAME}`,
      `Thank you for accepting. We are glad you are joining us as ${l.role}.`,
      `Your first day is ${longDay(l.start)}. Before then, please reply with a copy of your proof of identity${l.kind === "contract" ? ", your PAN" : ", your education or work records,"} and the bank account we should pay into.`,
      `I'll write again before you start with the plan for your first day.`,
    );
  if (to === "declined")
    return compose(
      l,
      `Thank you for letting us know`,
      `Thank you for telling us, and for the time you gave us. I'm sorry it didn't work out this time. I wish you all the best, and you are welcome to write to us again.`,
    );
  return compose(
    l,
    `About your offer from ${BUSINESS_NAME}`,
    `I'm sorry to tell you that we have to withdraw our offer for the ${thing(l)} as ${l.role}. Please treat the letter we sent you as no longer valid.`,
    `If you would like to talk about it, reply here or call me on ${CONTACT_PHONE}.`,
  );
}

/** Ten in the morning in India, two days before the last day to answer, or one when time is short. */
export function reminderTime(replyBy: string, now = Date.now()): string | null {
  for (const days of [2, 1]) {
    const at = Date.parse(`${replyBy}T10:00:00+05:30`) - days * 864e5;
    if (at - now > 30 * 864e5) return null;
    // Nobody wants a reminder on the day the offer came.
    if (at - now > 20 * 36e5) return new Date(at).toISOString();
  }
  return null;
}
