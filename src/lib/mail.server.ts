import { CONTACT_EMAIL } from "./seo";

export interface Outgoing {
  from?: string;
  replyTo?: string;
  bcc?: string;
  to: string;
  subject: string;
  text: string;
  attachments?: { filename: string; content: string }[];
  /** An ISO time, at most 30 days ahead. The mail waits at Resend until then. */
  at?: string;
  /** Resend sends one mail for each key, however often it is asked within a day. */
  key?: string;
}
export type Sent = { ok: true; id: string } | { ok: false; error: string };

async function resend(path: string, body?: unknown, key?: string): Promise<Sent> {
  const secret = process.env["RESEND_API_KEY"];
  if (!secret) return { ok: false, error: "The mail service has no key on this server." };
  try {
    const res = await fetch(`https://api.resend.com/emails${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    });
    const answer = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (res.ok && answer.id) return { ok: true, id: answer.id };
    console.error("Resend refused a mail", res.status);
    return {
      ok: false,
      error: `The mail service refused it (${res.status}): ${answer.message ?? "no reason given"}`,
    };
  } catch (e) {
    console.error("Resend could not be reached", e instanceof Error ? e.name : "");
    return { ok: false, error: "The mail service did not answer." };
  }
}

export const deliver = (m: Outgoing) =>
  resend(
    "",
    {
      from: m.from ?? `Prajan from Quietora Labs <${CONTACT_EMAIL}>`,
      to: [m.to],
      reply_to: m.replyTo ?? CONTACT_EMAIL,
      subject: m.subject,
      text: m.text,
      ...(m.bcc ? { bcc: [m.bcc] } : {}),
      ...(m.attachments ? { attachments: m.attachments } : {}),
      ...(m.at ? { scheduled_at: m.at } : {}),
    },
    m.key,
  );

/** Calls off a mail that is still waiting. */
export const callOff = (id: string) => resend(`/${encodeURIComponent(id)}/cancel`);

/** Sends through Resend. Without a key nothing is sent, and the page doesn't promise a mail. */
export async function sendMail(to: string, mail: { subject: string; text: string }) {
  return (await deliver({ to, ...mail })).ok;
}
