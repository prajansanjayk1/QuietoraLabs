import { today, type Kind, type Letter } from "./offer-letter";

/*
 * Fills an offer letter from what we already know: the application, the job opening and the way
 * the last letter was signed. Everything can be changed afterwards.
 */

export interface Applicant {
  name: string;
  email: string;
  role_title: string | null;
  details: unknown;
}
export interface Opening {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary_range: string;
}

export const text = (details: unknown, key: string) => {
  const v = (details as Record<string, unknown> | null)?.[key];
  return typeof v === "string" ? v.trim() : "";
};

/** The parts that a salary usually has here. Basic pay is half, which the labour codes ask for. */
export function splitPay(l: Pick<Letter, "pay" | "every">): Letter["parts"] {
  if (l.pay < 1200 || l.every === "total") return [];
  const share = (n: number) => Math.ceil(l.pay * n);
  const basic = share(0.5);
  const rent = share(0.2);
  return [
    { name: "Basic pay", amount: basic },
    { name: "House rent allowance", amount: rent },
    { name: "Special allowance", amount: Math.round((l.pay - basic - rent) * 100) / 100 },
  ].filter((p) => p.amount > 0);
}
export const isUsualSplit = (l: Pick<Letter, "pay" | "every" | "parts">) =>
  JSON.stringify(l.parts) === JSON.stringify(splitPay(l));

/** Reads "₹16L", "18-28 LPA", "₹45,000/mo stipend". The first amount counts. */
export function readPay(said: string): { pay: number; every: "month" | "year" } | null {
  const m = /(\d[\d,]*(?:\.\d+)?)\s*(lakhs?|lacs?|lpa|l|crores?|cr|k)?(?![a-z])/i.exec(said);
  if (!m) return null;
  let unit = (m[2] ?? "").toLowerCase();
  const n = Number(m[1]!.replaceAll(",", ""));
  // In "18 to 28 LPA" the unit stands behind the second number only.
  if (!unit && n < 1000)
    unit = /\d\s*(lakhs?|lacs?|lpa|l|crores?|cr|k)(?![a-z])/i.exec(said)?.[1]?.toLowerCase() ?? "";
  const pay = Math.round(
    n * (unit.startsWith("l") ? 1e5 : unit.startsWith("c") ? 1e7 : unit === "k" ? 1e3 : 1),
  );
  if (pay < 1000) return null;
  const monthly = /month|\/\s*mo\b|\bp\.?m\b|stipend/i.test(said);
  const yearly = /year|annum|annual|\bp\.?a\b|lpa|ctc/i.test(said);
  return { pay, every: monthly || (!yearly && pay < 100000) ? "month" : "year" };
}

const addDays = (d: string, n: number) =>
  new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const addMonths = (d: string, n: number) => {
  const at = new Date(`${d}T00:00:00Z`);
  const day = at.getUTCDate();
  at.setUTCMonth(at.getUTCMonth() + n);
  // 30 November and three months is the last day of February.
  if (at.getUTCDate() !== day) at.setUTCDate(0);
  return at.toISOString().slice(0, 10);
};

/** The Monday after they are free, and at least two weeks from now. */
function startDay(date: string, notice: string) {
  const days = [...notice.matchAll(/(\d+)\s*(month|week)?/gi)].map(
    (m) => Number(m[1]) * (/month/i.test(m[2] ?? "") ? 30 : /week/i.test(m[2] ?? "") ? 7 : 1),
  );
  const free = addDays(date, Math.max(14, Math.min(180, Math.max(0, ...days)) + 7));
  return addDays(free, (8 - new Date(`${free}T00:00:00Z`).getUTCDay()) % 7);
}

/** What changes when a job becomes an internship or a contract. */
export function asKind(l: Letter, kind: Kind): Letter {
  const next: Letter = {
    ...l,
    kind,
    basis: kind === "job" ? "Full-time" : "",
    every: kind === "job" ? "year" : kind === "internship" ? "month" : "total",
    end: kind === "job" ? "" : l.start && (l.end || addMonths(l.start, 3)),
    probation: kind === "job" ? 3 : 0,
    leave: kind === "job" ? 18 : 0,
    notice: kind === "job" ? 30 : kind === "internship" ? 7 : 15,
  };
  if (l.every !== next.every && l.every !== "total" && next.every !== "total")
    next.pay = Math.round(next.every === "year" ? l.pay * 12 : l.pay / 12);
  next.parts = kind === "job" ? splitPay(next) : [];
  return next;
}

export const kindOf = (type: string): Kind =>
  /intern|fellow/i.test(type)
    ? "internship"
    : /contract|freelance/i.test(type)
      ? "contract"
      : "job";

export function fillLetter(
  who: Applicant | null,
  job: Opening | null,
  signed: { signer: string; title: string },
  date = today(),
): Letter {
  const d = who?.details;
  const role = job?.title ?? who?.role_title ?? "";
  const kind = kindOf(job?.type ?? role);
  const start = startDay(date, text(d, "noticePeriod"));
  const pay = readPay(text(d, "expectedCtc")) ?? readPay(job?.salary_range ?? "");
  const basis = (job?.type ?? "").replace(/\s*[(/].*$/, "");
  const base: Letter = {
    kind,
    date,
    replyBy: addDays(date, 7),
    name: who?.name.trim() ?? "",
    email: who?.email ?? "",
    address: text(d, "location"),
    // "Full-Stack Engineer (React 19, Cloud)" is an advert. The letter names the position.
    role: role.replace(/\s*\([^)]*\)\s*$/, ""),
    basis: "",
    team: job?.department ?? "",
    manager: signed.signer && `${signed.signer}, ${signed.title}`,
    place: job?.location.split(" / ")[0] || "Remote (India)",
    hours: "Monday to Friday, about 40 hours a week",
    start,
    end: "",
    pay: 0,
    every: "year",
    parts: [],
    payNote: "",
    probation: 0,
    notice: 0,
    leave: 0,
    extra: "",
    ...signed,
  };
  const l = asKind(base, kind);
  if (kind === "job" && basis) l.basis = basis;
  if (pay) {
    l.pay = pay.pay;
    l.every = pay.every;
    // A job is usually spoken of by the year.
    if (kind === "job" && pay.every === "month")
      Object.assign(l, { pay: pay.pay * 12, every: "year" });
    if (kind === "job") l.parts = splitPay(l);
  }
  return l;
}

/** The opening that someone applied for. */
export const openingOf = <T extends Opening>(who: Applicant, jobs: T[]) =>
  jobs.find((j) => j.id === text(who.details, "jobId")) ??
  jobs.find((j) => j.title === who.role_title || j.title === text(who.details, "appliedRole")) ??
  null;
