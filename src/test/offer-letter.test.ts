import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { BOLD, MARK, REGULAR } from "@/lib/offer-fonts";
import { layOut, letterSchema, PAGE, rupees, unprintable, type Letter } from "@/lib/offer-letter";
import { offerPdf, pdfName } from "@/lib/offer-pdf.server";
import { offerMail, reminderTime, statusMail } from "@/lib/offer-mails";

const fonts = { regular: REGULAR, bold: BOLD, mark: MARK };
const job: Letter = {
  kind: "job",
  date: "2027-01-04",
  replyBy: "2027-01-14",
  name: "Asha Rao",
  email: "asha@example.com",
  address: "12 Lake Road\nChennai 600001",
  role: "Full-Stack Engineer",
  basis: "Full-time",
  team: "Web and Studio Platform",
  manager: "Prajan, Founder",
  place: "Remote (India)",
  hours: "40 hours a week, Monday to Friday",
  start: "2027-02-01",
  end: "",
  pay: 1600000,
  every: "year",
  parts: [
    { name: "Basic pay", amount: 800000 },
    { name: "House rent allowance", amount: 320000 },
    { name: "Special allowance", amount: 480000 },
  ],
  payNote: "",
  probation: 3,
  notice: 30,
  leave: 18,
  extra: "",
  signer: "Prajan",
  title: "Founder",
};
const intern: Letter = {
  ...job,
  kind: "internship",
  role: "Product & Engineering Intern",
  basis: "",
  end: "2027-07-31",
  pay: 35000,
  every: "month",
  parts: [],
  leave: 0,
  probation: 0,
  notice: 15,
  extra: "You get a certificate when you complete the internship.",
};
const text = (l: Letter) =>
  layOut(l, "QL-2027-001", fonts)
    .map((p) => p.map((m) => (m.kind === "text" ? m.text : "")).join(" "))
    .join(" ");

describe("Offer letter", () => {
  it("accepts a whole letter and refuses what can't be right", () => {
    expect(letterSchema.safeParse(job).success).toBe(true);
    const wrong = (more: Partial<Letter>) =>
      letterSchema.safeParse({ ...job, ...more }).error?.issues.map((i) => i.path[0]);
    expect(wrong({ parts: [{ name: "Basic pay", amount: 1 }] })).toEqual(["parts"]);
    expect(wrong({ replyBy: "2027-01-01" })).toEqual(["replyBy"]);
    expect(wrong({ start: "2026-01-01" })).toEqual(["start"]);
    expect(wrong({ kind: "internship" })).toEqual(["end"]);
    expect(wrong({ signer: " " })).toEqual(["signer"]);
    expect(wrong({ email: "asha" })).toEqual(["email"]);
  });

  it("keeps every line inside the page, however long the texts are", () => {
    const long = "Principal Engineer for Everything That Has a Very Long Name Indeed "
      .repeat(4)
      .slice(0, 100);
    const most: Letter = {
      ...job,
      role: long,
      place: "x".repeat(100),
      payNote: "Word ".repeat(60).trim(),
      extra: Array.from({ length: 20 }, () =>
        "One more thing that we agreed on when we talked about it.".repeat(2),
      )
        .join("\n")
        .slice(0, 2000),
      parts: Array.from({ length: 10 }, (_, i) => ({ name: `Part ${i}`, amount: 160000 })),
    };
    for (const l of [
      job,
      intern,
      most,
      { ...job, kind: "contract", end: "2027-06-30", every: "total", parts: [] } as Letter,
    ]) {
      const pages = layOut(l, "QL-2027-001", fonts);
      for (const page of pages)
        for (const m of page) {
          expect(m.y).toBeGreaterThan(0);
          expect(m.y).toBeLessThan(PAGE.height - 30);
          if (m.kind === "text") expect(m.x + m.width).toBeLessThanOrEqual(PAGE.width - 63.9);
        }
      const signed = pages.at(-1)!.map((m) => (m.kind === "text" ? m.text : ""));
      expect(signed).toEqual(expect.arrayContaining(["Regards,", "Prajan", "Founder"]));
      expect(signed.join(" ")).toContain("To accept,");
    }
  });

  it("says what was agreed, and nothing that belongs to another kind of offer", () => {
    expect(text(job)).toContain("₹16,00,000 a year");
    expect(text(job)).toContain("₹1,33,333");
    expect(text(job)).toContain("appointment letter");
    expect(text(intern)).toContain("₹35,000 a month");
    expect(text(intern)).not.toMatch(/employment|salary|Probation|appointment/i);
    expect(text(intern)).toContain("certificate");
    expect(text({ ...intern, pay: 0 })).not.toMatch(/bank transfer|₹/);
    expect(text({ ...intern, pay: 0 })).toContain("Unpaid");
    expect(rupees(12500.5)).toBe("₹12,500.50");
  });

  it("finds letters that the font can't print", () => {
    expect(unprintable({ ...job, name: "Zoë Müller", address: "a\nb" }, REGULAR)).toEqual([]);
    expect(unprintable({ ...job, name: "ஆஷா" }, REGULAR).length).toBeGreaterThan(0);
  });

  it("makes a PDF that is the same each time", async () => {
    const a = await offerPdf(job, "QL-2027-001");
    const b = await offerPdf(job, "QL-2027-001");
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
    const doc = await PDFDocument.load(a);
    expect(doc.getPageCount()).toBe(layOut(job, "QL-2027-001", fonts).length);
    expect(doc.getTitle()).toBe("Offer of employment: Asha Rao");
    expect(pdfName({ ...job, name: 'A/"b' })).toBe("Offer letter - Ab.pdf");
  });
});

describe("Offer mails", () => {
  it("name the main points and how to accept", () => {
    const m = offerMail(job);
    expect(m.subject).toBe("Your offer from Quietora Labs: Full-Stack Engineer");
    for (const t of [
      "Hi Asha,",
      "₹16,00,000 a year",
      "1 February 2027",
      "14 January 2027",
      "“I accept”",
      "Prajan\nFounder",
    ])
      expect(m.text).toContain(t);
    expect(statusMail(job, "accepted")?.text).toContain("1 February 2027");
    expect(statusMail(intern, "withdrawn")?.text).toContain("withdraw");
  });

  it("remind two days before, one day before when time is short, or not at all", () => {
    const now = (s: string) => new Date(s).getTime();
    expect(reminderTime("2027-01-14", now("2027-01-04T06:00:00Z"))).toBe(
      "2027-01-12T04:30:00.000Z",
    );
    expect(reminderTime("2027-01-06", now("2027-01-04T06:00:00Z"))).toBe(
      "2027-01-05T04:30:00.000Z",
    );
    expect(reminderTime("2027-01-05", now("2027-01-04T06:00:00Z"))).toBeNull();
    // Resend keeps a mail for at most 30 days.
    expect(reminderTime("2027-03-14", now("2027-01-04T06:00:00Z"))).toBeNull();
  });
});
