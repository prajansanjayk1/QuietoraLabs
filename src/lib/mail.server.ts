import { CONTACT_EMAIL } from "./seo";

/** Sends through Resend. Without a key nothing is sent, and the page doesn't promise a mail. */
export async function sendMail(to: string, mail: { subject: string; text: string; html: string }) {
  const key = process.env["RESEND_API_KEY"];
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `Quietora Labs <${CONTACT_EMAIL}>`,
        to: [to],
        reply_to: CONTACT_EMAIL,
        ...mail,
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) console.error("Resend refused a mail", res.status);
    return res.ok;
  } catch (e) {
    console.error("Resend could not be reached", e instanceof Error ? e.name : "");
    return false;
  }
}
