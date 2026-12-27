import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";
import { letterSchema, unprintable, type Letter } from "./offer-letter";
import { reminderMail, reminderTime, type Decision } from "./offer-mails";
import { BUSINESS_NAME, CAREERS_EMAIL } from "./seo";

type Row = Database["public"]["Tables"]["offer_letters"]["Row"];
export type OfferStatus = "draft" | "sending" | "sent" | "accepted" | "declined" | "withdrawn";
export type Offer = Omit<Row, "letter" | "log" | "status"> & {
  letter: Letter;
  log: { at: string; by: string; what: string }[];
  status: OfferStatus;
};
/** Problems that the person can do something about come back as a sentence, not as a crash. */
export type Answer = { ok: true; offer: Offer; note?: string } | { ok: false; error: string };
type Refused = { ok: false; error: string };

const no = (error: string): Refused => ({ ok: false, error });
const id = z.string().uuid();
const mail = z.object({
  subject: z.string().trim().min(1).max(200),
  text: z.string().trim().min(1).max(8000),
});
const GONE = "This offer no longer exists.";
const MISSING =
  "The table for offer letters is not in the database yet. Run drizzle/migrations/0002_offer_letters.sql.";

async function tools(context: { supabase: unknown; userId: string }) {
  const [{ assertAdmin }, { supabaseAdmin }] = await Promise.all([
    import("./admin.server"),
    import("@/integrations/supabase/client.server"),
  ]);
  await assertAdmin(context.supabase as Parameters<typeof assertAdmin>[0], context.userId);
  const { data } = await supabaseAdmin.auth.admin.getUserById(context.userId);
  const by = data.user?.email ?? "an administrator";
  const table = () => supabaseAdmin.from("offer_letters");
  const get = async (offer: string) => {
    const { data: row } = await table().select("*").eq("id", offer).maybeSingle();
    return row as unknown as Offer | null;
  };
  /** Writes only while the offer still has the state it was read with, so two clicks can't both win. */
  const change = async (
    o: Offer,
    to: Database["public"]["Tables"]["offer_letters"]["Update"],
    what?: string,
  ) => {
    const { data: row, error } = await table()
      .update({
        ...to,
        ...(what
          ? { log: [...o.log, { at: new Date().toISOString(), by, what }] as unknown as Json }
          : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", o.id)
      .eq("status", o.status)
      .eq("updated_at", o.updated_at)
      .select("*")
      .maybeSingle();
    if (error) console.error("offer_letters update", error.message);
    return row as unknown as Offer | null;
  };
  return { by, table, get, change, supabaseAdmin };
}
const BUSY =
  "This offer was changed or sent somewhere else. Close this window and look at it again.";
const from = (l: Letter) =>
  `${l.signer.replace(/[<>"\r\n,;:@]/g, "").trim()} from ${BUSINESS_NAME} <${CAREERS_EMAIL}>`;

async function check(l: Letter): Promise<string | null> {
  const { REGULAR } = await import("./offer-fonts");
  const odd = unprintable(l, REGULAR);
  return odd.length
    ? `The letter can't print ${odd.slice(0, 5).join(" ")}. Please use Latin letters.`
    : null;
}

export const listOffers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ ok: true; offers: Offer[] } | Refused> => {
    const { table } = await tools(context);
    const { data, error } = await table()
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error)
      return no(
        ["42P01", "PGRST205"].includes(error.code) ? MISSING : "The offers could not be read.",
      );
    return { ok: true, offers: data as unknown as Offer[] };
  });

export const saveOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: id.nullable(), submission: id.nullable(), letter: letterSchema }).parse(input),
  )
  .handler(async ({ data, context }): Promise<Answer> => {
    const { table, get, change, by } = await tools(context);
    const odd = await check(data.letter);
    if (odd) return no(odd);
    const letter = data.letter as unknown as Json;
    if (data.id) {
      const o = await get(data.id);
      if (!o) return no(GONE);
      if (o.status !== "draft")
        return no("This letter was sent, so it can't change any more. Make a copy instead.");
      const offer = await change(o, { letter });
      return offer ? { ok: true, offer } : no(BUSY);
    }
    const log = [{ at: new Date().toISOString(), by, what: "Written" }];
    const { data: row, error } = await table()
      .insert({ letter, submission_id: data.submission, log })
      .select("*")
      .single();
    if (error) {
      console.error("offer_letters insert", error.message);
      return no(
        ["42P01", "PGRST205"].includes(error.code) ? MISSING : "The offer could not be saved.",
      );
    }
    return { ok: true, offer: row as unknown as Offer };
  });

export const deleteOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id }).parse(input))
  .handler(async ({ data, context }): Promise<{ ok: true } | Refused> => {
    const { table } = await tools(context);
    // What was sent stays, as a record of what we promised.
    const { data: rows } = await table()
      .delete()
      .eq("id", data.id)
      .eq("status", "draft")
      .select("id");
    return rows?.length ? { ok: true } : no("Only drafts can be deleted.");
  });

export const downloadOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id }).parse(input))
  .handler(
    async ({ data, context }): Promise<{ ok: true; name: string; file: string } | Refused> => {
      const { get } = await tools(context);
      const o = await get(data.id);
      if (!o) return no(GONE);
      const { offerPdf, pdfName } = await import("./offer-pdf.server");
      return {
        ok: true,
        name: pdfName(o.letter),
        file: Buffer.from(await offerPdf(o.letter, o.ref)).toString("base64"),
      };
    },
  );

/** Sends the offer with its PDF. With `test` it goes to the administrator and changes nothing. */
export const sendOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id,
        mail,
        copy: z.boolean(),
        remind: z.boolean(),
        test: z.boolean(),
        seen: z.string(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<Answer> => {
    const { get, change, by, supabaseAdmin } = await tools(context);
    const o = await get(data.id);
    if (!o) return no(GONE);
    if (o.updated_at !== data.seen) return no(BUSY);
    const { today } = await import("./offer-letter");
    const { offerPdf, pdfName } = await import("./offer-pdf.server");
    const { deliver } = await import("./mail.server");
    const l = o.letter;
    const letter = {
      from: from(l),
      replyTo: CAREERS_EMAIL,
      text: data.mail.text,
      attachments: [
        { filename: pdfName(l), content: Buffer.from(await offerPdf(l, o.ref)).toString("base64") },
      ],
    };
    if (data.test) {
      const sent = await deliver({ ...letter, to: by, subject: `Test: ${data.mail.subject}` });
      return sent.ok
        ? { ok: true, offer: o, note: `A test is on its way to ${by}.` }
        : no(sent.error);
    }

    // A server that stopped halfway leaves "sending" behind. After two minutes it may be tried again;
    // the key below keeps the mail from going out twice.
    const stuck = o.status === "sending" && Date.now() - Date.parse(o.updated_at) > 120000;
    if (o.status === "sending" && !stuck) return no("This offer is being sent right now.");
    if (o.status !== "draft" && o.status !== "sent" && !stuck) return no("This offer is closed.");
    const again = o.sent_at !== null;
    if (l.replyBy < today()) return no("The last day to answer has passed. Change it first.");
    // The state is taken before anything goes out, so a second click finds the door closed.
    const mine = await change(o, { status: "sending" });
    if (!mine) return no(BUSY);
    const sent = await deliver({
      ...letter,
      to: l.email,
      subject: data.mail.subject,
      ...(data.copy ? { bcc: CAREERS_EMAIL } : {}),
      key: `offer-${o.id}-${o.log.length}`,
    });
    if (!sent.ok) {
      await change(mine, { status: again ? "sent" : "draft" }, `Sending failed. ${sent.error}`);
      return no(`${sent.error} The offer was not sent.`);
    }

    let reminder: { id: string; at: string } | null = null;
    let note = `Sent to ${l.email}.`;
    const at = data.remind && !o.reminder_id ? reminderTime(l.replyBy) : null;
    if (at) {
      const wait = await deliver({
        ...reminderMail(l),
        from: from(l),
        replyTo: CAREERS_EMAIL,
        to: l.email,
        at,
        key: `offer-reminder-${o.id}`,
      });
      if (wait.ok) reminder = { id: wait.id, at };
      else note += " The reminder could not be planned.";
    }
    const offer = await change(
      mine,
      {
        status: "sent",
        sent_at: new Date().toISOString(),
        ...(reminder ? { reminder_id: reminder.id, reminder_at: reminder.at } : {}),
      },
      again ? `Sent again to ${l.email}` : `Sent to ${l.email}`,
    );
    if (o.submission_id)
      await supabaseAdmin
        .from("submissions")
        .update({ status: "responded", updated_at: new Date().toISOString() })
        .eq("id", o.submission_id)
        .in("status", ["new", "in_review"]);
    return offer
      ? { ok: true, offer, note }
      : no(
          `The offer was sent to ${l.email}, but this could not be written down. Don't send it again.`,
        );
  });

const WHAT: Record<Decision, string> = {
  accepted: "Accepted",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

/** Writes down how it ended, calls the reminder off, and sends the mail that goes with it if there is one. */
export const decideOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ id, to: z.enum(["accepted", "declined", "withdrawn"]), mail: mail.nullable() })
      .parse(input),
  )
  .handler(async ({ data, context }): Promise<Answer> => {
    const { get, change } = await tools(context);
    const o = await get(data.id);
    if (!o) return no(GONE);
    if (o.status !== "sent" && !(o.status === "accepted" && data.to === "withdrawn"))
      return no("Only an offer that was sent and is still open can be closed.");
    const done = await change(
      o,
      { status: data.to, decided_at: new Date().toISOString() },
      WHAT[data.to],
    );
    if (!done) return no(BUSY);

    const { callOff, deliver } = await import("./mail.server");
    const said: string[] = [`${WHAT[data.to]}.`];
    let offer = done;
    if (o.reminder_id && o.reminder_at && Date.parse(o.reminder_at) > Date.now()) {
      const off = await callOff(o.reminder_id);
      const what = off.ok ? "Reminder called off" : "The reminder could not be called off";
      offer =
        (await change(offer, off.ok ? { reminder_id: null, reminder_at: null } : {}, what)) ??
        offer;
      said.push(
        off.ok
          ? "The reminder is called off."
          : "The reminder could not be called off, so it may still arrive.",
      );
    }
    if (data.mail) {
      const l = o.letter;
      const sent = await deliver({
        ...data.mail,
        from: from(l),
        replyTo: CAREERS_EMAIL,
        bcc: CAREERS_EMAIL,
        to: l.email,
        key: `offer-${data.to}-${o.id}`,
      });
      offer =
        (await change(
          offer,
          {},
          sent.ok ? `Mail sent: ${data.mail.subject}` : `Mail failed. ${sent.error}`,
        )) ?? offer;
      said.push(
        sent.ok ? `The mail to ${l.email} is on its way.` : `The mail was not sent. ${sent.error}`,
      );
    }
    return { ok: true, offer, note: said.join(" ") };
  });
