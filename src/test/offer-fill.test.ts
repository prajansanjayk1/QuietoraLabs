import { describe, expect, it } from "vitest";
import {
  addMonths,
  asKind,
  fillLetter,
  isUsualSplit,
  openingOf,
  readPay,
  splitPay,
} from "@/lib/offer-fill";
import { letterSchema, monthly } from "@/lib/offer-letter";

const signed = { signer: "Prajan", title: "Founder" };
const job = {
  id: "j1",
  title: "Full-Stack Engineer (React 19, TypeScript & Cloud)",
  department: "Web",
  location: "Remote (India) / Bengaluru",
  type: "Full-time",
  salary_range: "₹14L - ₹22L CTC",
};
const who = {
  name: "Asha Rao",
  email: "asha@example.com",
  role_title: job.title,
  details: { jobId: "j1", noticePeriod: "30 days", expectedCtc: "₹16L", location: "Chennai" },
};

describe("filling an offer", () => {
  it("reads pay the way people write it", () => {
    expect(readPay("₹16L")).toEqual({ pay: 1600000, every: "year" });
    expect(readPay("18 to 28 LPA")).toEqual({ pay: 1800000, every: "year" });
    expect(readPay("₹45,000/mo stipend")).toEqual({ pay: 45000, every: "month" });
    expect(readPay("₹35,000 - ₹50,000 / month stipend")).toEqual({ pay: 35000, every: "month" });
    expect(readPay("12.5 lakhs")).toEqual({ pay: 1250000, every: "year" });
    expect(readPay("40k per month")).toEqual({ pay: 40000, every: "month" });
    expect(readPay("8,00,000 per annum")).toEqual({ pay: 800000, every: "year" });
    expect(readPay("Not specified")).toBeNull();
    expect(readPay("5 years")).toBeNull();
  });

  it("splits pay so that basic is at least half and nothing is lost", () => {
    for (const pay of [1600000, 999999, 35001, 1200]) {
      const parts = splitPay({ pay, every: "year" });
      expect(parts.reduce((a, p) => a + p.amount, 0)).toBe(pay);
      expect(parts[0]!.amount).toBeGreaterThanOrEqual(pay / 2);
    }
  });

  it("rounds the months so that they add up", () => {
    expect(monthly([800000, 320000, 480000])).toEqual([66667, 26666, 40000]);
    expect(monthly([500000, 200000, 299999]).reduce((a, n) => a + n)).toBe(83333);
  });

  it("makes a letter that is ready to send", () => {
    const l = fillLetter(who, openingOf(who, [job]), signed, "2026-12-27");
    expect(letterSchema.safeParse(l).error?.issues).toBeUndefined();
    expect(l).toMatchObject({
      kind: "job",
      role: "Full-Stack Engineer",
      place: "Remote (India)",
      start: "2027-02-08",
      replyBy: "2027-01-03",
      pay: 1600000,
      signer: "Prajan",
      title: "Founder",
    });
    expect(isUsualSplit(l)).toBe(true);
  });

  it("makes an internship with an end", () => {
    const l = fillLetter(
      { ...who, details: { expectedCtc: "" } },
      { ...job, title: "Intern", type: "Internship", salary_range: "₹35,000 / month" },
      signed,
      "2026-12-27",
    );
    expect(letterSchema.safeParse(l).success).toBe(true);
    expect(l).toMatchObject({
      kind: "internship",
      every: "month",
      pay: 35000,
      parts: [],
      end: "2027-04-11",
    });
    expect(asKind(l, "job")).toMatchObject({ every: "year", pay: 420000, end: "" });
  });

  it("counts months to the end of a short one", () => {
    expect(addMonths("2026-11-30", 3)).toBe("2027-02-28");
  });
});
