import { describe, expect, it } from "vitest";
import { cell, toCsv } from "@/components/admin/csv";
import { isCandidate, webLink, type SubmissionRow } from "@/components/admin/shared";

const row = {
  id: "1",
  kind: "contact",
  status: "new",
  name: 'Asha "Ash" Rao',
  email: "asha@example.com",
  organization: null,
  role_title: null,
  enquiry_type: "Careers",
  message: "=HYPERLINK(1) #1,\nline two",
  details: {},
  created_at: "2026-12-27",
  source_path: null,
} as unknown as SubmissionRow;

describe("the admin lists", () => {
  it("exports safely", () => {
    expect(cell('=1+1 "x"')).toBe(`"'=1+1 ""x"""`);
    expect(toCsv([row])).toContain(`"Asha ""Ash"" Rao"`);
    expect(toCsv([row])).toContain(`"'=HYPERLINK(1) #1,\nline two"`);
  });
  it("knows a candidate", () => {
    expect(isCandidate(row)).toBe(true);
    expect(isCandidate({ ...row, enquiry_type: "General enquiry" })).toBe(false);
  });
  it("only links to web addresses", () => {
    expect(webLink("linkedin.com/in/asha")).toBe("https://linkedin.com/in/asha");
    expect(webLink("https://x.dev")).toBe("https://x.dev");
    expect(webLink("javascript:alert(1)")).toBeNull();
    expect(webLink("none")).toBeNull();
  });
});
