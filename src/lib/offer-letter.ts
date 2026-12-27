import { z } from "zod";
import { BUSINESS_NAME, CAREERS_EMAIL, CONTACT_PHONE } from "./seo";
import type { LetterFont } from "./offer-fonts";

/*
 * An offer letter: what it holds, what it says and where every line stands on the page.
 * The preview in /admin and the PDF are both drawn from layOut(), so they can't differ.
 */

export const KINDS = { job: "Job", internship: "Internship", contract: "Contract" } as const;
export type Kind = keyof typeof KINDS;

const day = z.string().regex(/^\d{4}-\d\d-\d\d$/, "Choose a date");
const line = (max: number) => z.string().trim().max(max);
const need = (max: number, what: string) => line(max).min(1, what);

export const letterSchema = z
  .object({
    kind: z.enum(["job", "internship", "contract"]),
    date: day,
    replyBy: day,
    name: need(80, "Whose offer is it?"),
    email: z.string().trim().toLowerCase().email("This isn't an email address").max(254),
    address: line(240),
    role: need(100, "Which position?"),
    basis: line(40),
    team: line(80),
    manager: line(80),
    place: need(100, "Where will they work?"),
    hours: line(100),
    start: day,
    end: z.union([day, z.literal("")]),
    pay: z.number().min(0).max(1e9),
    every: z.enum(["month", "year", "total"]),
    parts: z
      .array(z.object({ name: need(60, "Name this part"), amount: z.number().min(0).max(1e9) }))
      .max(10),
    payNote: line(300),
    probation: z.number().int().min(0).max(12),
    notice: z.number().int().min(0).max(180),
    leave: z.number().int().min(0).max(60),
    extra: line(2000),
    signer: need(80, "Who signs?"),
    title: need(80, "What is their designation?"),
  })
  .superRefine((l, ctx) => {
    const no = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    if (l.replyBy < l.date) no("replyBy", "This is before the date of the letter");
    if (l.start < l.date) no("start", "This is before the date of the letter");
    if (l.end && l.end <= l.start) no("end", "This is before the start");
    if (l.kind !== "job" && !l.end) no("end", "Choose the last day");
    if (l.parts.length && l.parts.reduce((a, p) => a + p.amount, 0) !== l.pay)
      no("parts", "The parts don't add up to the pay");
  });
export type Letter = z.infer<typeof letterSchema>;

const LOCALE = "en-IN";
export const rupees = (n: number) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
export const longDay = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export const payText = (l: Letter) =>
  l.pay === 0
    ? "Unpaid"
    : `${rupees(l.pay)} ${l.every === "total" ? "in total" : l.every === "year" ? "a year" : "a month"}`;
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
/** Today in India, whatever clock the server or the laptop has. */
export const today = (plus = 0) =>
  new Date(Date.now() + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10);

/** A twelfth of each amount in whole rupees, rounded so that they add up to a twelfth of the total. */
export function monthly(years: number[]) {
  const out = years.map((n) => Math.floor(n / 12));
  const total = Math.round(years.reduce((a, n) => a + n, 0) / 12);
  const order = years
    .map((n, i) => ({ i, rest: n / 12 - out[i]! }))
    .sort((a, b) => b.rest - a.rest);
  for (const { i } of order.slice(0, total - out.reduce((a, n) => a + n, 0))) out[i]!++;
  return out;
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** What the letter says, before it is put on a page. **Two stars** make words bold. */
export function wording(l: Letter) {
  const job = l.kind === "job";
  const intern = l.kind === "internship";
  const rows: [string, string][] = [["Position", l.role]];
  const row = (k: string, v: string) => v && rows.push([k, v]);
  row("Type", l.basis || KINDS[l.kind]);
  row("Team", l.team);
  row("Start date", longDay(l.start));
  row(job ? "End date" : "Last day", l.end && longDay(l.end));
  row(l.kind === "contract" ? "Contact" : "Reports to", l.manager);
  row("Place of work", l.place);
  row("Working hours", l.hours);
  row(job ? "Salary" : intern ? "Stipend" : "Fee", payText(l));

  const terms: [string, string][] = [];
  const pays = {
    job: "We pay your salary by bank transfer at the end of each month. Tax and other deductions that the law requires are taken from the amount above.",
    internship:
      "We pay your stipend by bank transfer at the end of each month. If the law requires tax to be deducted, it is taken from the amount above.",
    contract:
      "We pay within 15 days of receiving your invoice, by bank transfer. If the law requires tax to be deducted at source, we deduct it and give you the certificate.",
  }[l.kind];
  if (l.pay > 0 || l.payNote)
    terms.push(["Payment", [l.pay > 0 && pays, l.payNote].filter(Boolean).join(" ")]);
  if (l.kind === "contract")
    terms.push([
      "Your status",
      "You work as an independent contractor and not as an employee. You decide how you do the work, and you look after your own taxes, insurance and equipment.",
    ]);
  if (job && l.probation)
    terms.push([
      "Probation",
      `The first ${l.probation === 1 ? "month is" : count(l.probation, "month") + " are"} a probation period. We will tell you how it is going along the way, and confirm your position in writing when it ends.`,
    ]);
  if (job && l.leave)
    terms.push([
      "Leave",
      `You have ${count(l.leave, "day")} of paid leave a year, besides public holidays. Where the law gives you more, the law applies.`,
    ]);
  if (l.notice)
    terms.push([
      "Notice",
      `Either of us can end this ${job ? "employment" : intern ? "internship" : "contract"} earlier with ${count(l.notice, "day")} of written notice.`,
    ]);
  terms.push([
    "Confidentiality",
    "You will see things that are not public, such as code, plans, and details about users and partners. Please keep them private, while you work with us and afterwards.",
  ]);
  terms.push([
    "Your work",
    `What you create for us in this ${job ? "job" : intern ? "internship" : "contract"} belongs to ${BUSINESS_NAME}${l.kind === "contract" ? " once it is paid for" : ""}. What you made before, or make in your own time without our equipment or confidential information, stays yours.`,
  ]);
  terms.push([
    "Before you start",
    `This offer depends on a copy of your proof of identity${l.kind === "contract" ? " and your PAN" : " and of your education or work records"}, and on no other agreement keeping you from working with us.`,
  ]);
  if (job)
    terms.push([
      "When you join",
      "You will get an appointment letter with the full terms of your employment. If it differs from this letter, the appointment letter applies.",
    ]);
  if (intern)
    terms.push([
      "Afterwards",
      "The internship ends on its last day. It is a chance to learn, and not a promise of a job, though we are glad to talk about one.",
    ]);
  const extra = l.extra
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

  return {
    heading: {
      job: "Offer of employment",
      internship: "Offer of an internship",
      contract: "Offer of a contract",
    }[l.kind],
    greeting: `Dear ${firstName(l.name)},`,
    opening: `We are happy to offer you ${{ job: "the position of", internship: "an internship as", contract: "a contract as" }[l.kind]} **${l.role}** at ${BUSINESS_NAME}. This letter sets out the main terms.`,
    rows,
    parts: l.parts,
    terms,
    extra,
    accept: `**To accept,** reply to the email that brought you this letter and write “I accept”. Please do so by **${longDay(l.replyBy)}**. After that day the offer ends, unless we agree on another one.`,
    closing: `If anything is unclear, write to us or call before you decide. We look forward to working with you.`,
  };
}

/** Letters that the font can't print. An empty list means all is well. */
export function unprintable(l: Letter, font: LetterFont) {
  const all = Object.values(l).flatMap((v) =>
    typeof v === "string" ? [v] : Array.isArray(v) ? v.map((p) => p.name) : [],
  );
  return [...new Set([...all.join("")].filter((c) => c !== "\n" && font.widths[c] === undefined))];
}

// ---- where everything stands ----

export const PAGE = { width: 595.28, height: 841.89 };
const LEFT = 64;
const RIGHT = PAGE.width - LEFT;
const BOTTOM = PAGE.height - 78;
const NAVY = "#0c2441";
const TEXT = "#26333f";
const SOFT = "#5a6978";
const RULE = "#d9e1e7";

export type Mark =
  | {
      kind: "text";
      x: number;
      y: number;
      text: string;
      size: number;
      bold: boolean;
      color: string;
      width: number;
    }
  | { kind: "line"; x: number; y: number; to: number; color: string }
  | { kind: "logo"; x: number; y: number; width: number; height: number };

export function layOut(
  l: Letter,
  ref: string,
  fonts: { regular: LetterFont; bold: LetterFont; mark: { width: number; height: number } },
): Mark[][] {
  const w = wording(l);
  const pages: Mark[][] = [[]];
  let y = 0;
  const wide = (s: string, size: number, bold = false) => {
    let n = 0;
    for (const c of s) n += (bold ? fonts.bold : fonts.regular).widths[c] ?? 0;
    return (n * size) / 1000;
  };
  const put = (
    text: string,
    x: number,
    at: number,
    size: number,
    bold = false,
    color = TEXT,
    page = pages.at(-1)!,
  ) => {
    if (text)
      page.push({ kind: "text", x, y: at, text, size, bold, color, width: wide(text, size, bold) });
  };
  const rule = (at: number, color = RULE) =>
    pages.at(-1)!.push({ kind: "line", x: LEFT, y: at, to: RIGHT, color });

  type Bit = { text: string; bold: boolean };
  /** Breaks a text into lines. A word that is longer than a line is cut. */
  const lines = (text: string, size: number, room: number, bold = false): Bit[][] => {
    const words = text.split("**").flatMap((part, i) =>
      part
        .split(/( +)/)
        .filter(Boolean)
        .map((t): Bit => ({ text: t, bold: bold || i % 2 === 1 })),
    );
    const out: Bit[][] = [[]];
    let used = 0;
    for (const word of words) {
      let { text: t } = word;
      if (t.trim() && used > 0 && used + wide(t, size, word.bold) > room) {
        const last = out.at(-1)!;
        while (last.at(-1)?.text.trim() === "") last.pop();
        out.push([]);
        used = 0;
      }
      if (!t.trim() && used === 0) continue;
      while (wide(t, size, word.bold) > room) {
        let n = t.length - 1;
        while (n > 1 && wide(t.slice(0, n), size, word.bold) > room) n--;
        out.at(-1)!.push({ text: t.slice(0, n), bold: word.bold });
        out.push([]);
        t = t.slice(n);
      }
      out.at(-1)!.push({ text: t, bold: word.bold });
      used += wide(t, size, word.bold);
    }
    return out;
  };
  const draw = (bits: Bit[], x: number, at: number, size: number, color = TEXT) => {
    // Neighbours in the same weight are one piece, so that the text can be selected and copied.
    let piece = "";
    let from = x;
    bits.forEach((b, i) => {
      piece += b.text;
      if (bits[i + 1]?.bold !== b.bold) {
        put(piece, from, at, size, b.bold, color);
        from += wide(piece, size, b.bold);
        piece = "";
      }
    });
  };
  const turn = () => {
    pages.push([]);
    y = 72;
  };
  const room = (height: number) => {
    if (y + height > BOTTOM) turn();
  };
  const SIZE = 10.3;
  const LEAD = 15.4;
  const block = (text: string, x = LEFT, space = RIGHT - x, bold = false, color = TEXT) => {
    const all = lines(text, SIZE, space, bold);
    all.forEach((bits) => {
      room(LEAD);
      y += LEAD;
      draw(bits, x, y, SIZE, color);
    });
  };

  // The head of the letter.
  const high = 40;
  pages[0]!.push({
    kind: "logo",
    x: LEFT,
    y: 46,
    width: (high * fonts.mark.width) / fonts.mark.height,
    height: high,
  });
  put("Quietora", LEFT + 54, 73, 19, true, NAVY);
  put("Labs", LEFT + 54 + wide("Quietora ", 19, true), 73, 19, false, NAVY);
  [CAREERS_EMAIL, CONTACT_PHONE, "quietoralabs.in"].forEach((t, i) =>
    put(t, RIGHT - wide(t, 8.8), 56 + i * 12.4, 8.8, false, SOFT),
  );
  rule(104);

  y = 132;
  put(longDay(l.date), LEFT, y, SIZE);
  put(ref, RIGHT - wide(ref, SIZE), y, SIZE, false, SOFT);
  y += 26;
  put(l.name, LEFT, y, SIZE, true, NAVY);
  l.address
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((x) => block(x, LEFT, 300));
  block(l.email, LEFT);
  y += 38;
  put(w.heading, LEFT, y, 20, true, NAVY);
  y += 12;
  block(w.greeting);
  y += 6;
  block(w.opening);
  y += 14;

  // The main terms: a name on the left, what was agreed on the right.
  const MID = LEFT + 128;
  for (const [k, v] of w.rows) {
    const all = lines(v, SIZE, RIGHT - MID, true);
    const height = all.length * LEAD + 7;
    room(height);
    rule(y);
    put(k, LEFT, y + LEAD, SIZE, false, SOFT);
    all.forEach((bits, i) => draw(bits, MID, y + LEAD * (i + 1), SIZE, NAVY));
    y += height;
  }
  rule(y);

  if (w.parts.length) {
    const unit =
      l.every === "year"
        ? ["A month", "A year"]
        : l.every === "month"
          ? ["A month", "A year"]
          : ["", "Amount"];
    const months = monthly(w.parts.map((p) => p.amount));
    const sums = (n: number, i: number): [string, string] =>
      l.every === "total"
        ? ["", rupees(n)]
        : l.every === "year"
          ? [rupees(months[i] ?? Math.round(n / 12)), rupees(n)]
          : [rupees(n), rupees(n * 12)];
    const cell = (t: string, right: number, bold: boolean, color: string) =>
      put(t, right - wide(t, SIZE, bold), y + LEAD, SIZE, bold, color);
    const COL = RIGHT - 118;
    y += 22;
    room((w.parts.length + 2) * 22.4 + 10);
    put(w.rows.at(-1)![0] + " in parts", LEFT, y + LEAD, SIZE, true, NAVY);
    cell(unit[0]!, COL, false, SOFT);
    cell(unit[1]!, RIGHT, false, SOFT);
    y += LEAD + 7;
    const all = [...w.parts, { name: "Total", amount: l.pay }];
    all.forEach((p, i) => {
      const total = i === all.length - 1;
      rule(y);
      put(p.name, LEFT, y + LEAD, SIZE, total, total ? NAVY : TEXT);
      const [a, b] = sums(p.amount, i);
      cell(a, COL, total, total ? NAVY : TEXT);
      cell(b, RIGHT, total, total ? NAVY : TEXT);
      y += LEAD + 7;
    });
    rule(y);
  }

  y += 14;
  for (const [k, v] of w.terms) {
    const all = lines(v, SIZE, RIGHT - MID);
    // A term stays in one piece.
    room(all.length * LEAD + 7);
    put(k, LEFT, y + LEAD, SIZE, true, NAVY);
    all.forEach((bits) => {
      y += LEAD;
      draw(bits, MID, y, SIZE);
    });
    y += 7;
  }
  if (w.extra.length) {
    w.extra.forEach((t, i) => {
      const all = lines(t.replaceAll("**", ""), SIZE, RIGHT - MID);
      room(LEAD * Math.min(all.length, 2));
      if (i === 0) put("Also agreed", LEFT, y + LEAD, SIZE, true, NAVY);
      all.forEach((bits) => {
        room(LEAD);
        y += LEAD;
        draw(bits, MID, y, SIZE);
      });
      y += 4;
    });
    y += 3;
  }

  // How to accept and the signature stay together, so nobody signs an empty page.
  const end =
    (lines(w.accept, SIZE, RIGHT - LEFT).length + lines(w.closing, SIZE, RIGHT - LEFT).length) *
      LEAD +
    112;
  y += 10;
  room(end);
  block(w.accept);
  y += 7;
  block(w.closing);
  y += 34;
  put("Regards,", LEFT, y, SIZE);
  y += 26;
  put(l.signer, LEFT, y, 14, true, NAVY);
  y += 16;
  put(l.title, LEFT, y, SIZE);
  y += LEAD;
  put(BUSINESS_NAME, LEFT, y, SIZE);

  pages.forEach((page, i) => {
    const n = `Page ${i + 1} of ${pages.length}`;
    put(`${ref}, offer to ${l.name}`, LEFT, PAGE.height - 40, 8.4, false, SOFT, page);
    put(n, RIGHT - wide(n, 8.4), PAGE.height - 40, 8.4, false, SOFT, page);
  });
  return pages;
}
