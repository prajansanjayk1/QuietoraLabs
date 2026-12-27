import { isCandidate, type SubmissionRow } from "./shared";

/** Quotes a cell, and keeps a spreadsheet from running what a visitor typed as a formula. */
export const cell = (v: string) =>
  `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replaceAll('"', '""')}"`;

export function toCsv(rows: SubmissionRow[]) {
  const head = [
    "Kind",
    "State",
    "Name",
    "Email",
    "Organisation",
    "Role",
    "About",
    "Message",
    "Details",
    "Date",
  ];
  const lines = rows.map((s) => [
    isCandidate(s) ? "career_application" : s.kind,
    s.status,
    s.name,
    s.email,
    s.organization ?? "",
    s.role_title ?? "",
    s.enquiry_type ?? "",
    s.message ?? "",
    JSON.stringify(s.details ?? {}),
    s.created_at,
  ]);
  return [head, ...lines].map((l) => l.map(cell).join(",")).join("\r\n");
}

export function save(name: string, parts: BlobPart[], type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(parts, { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// Excel needs the mark at the front to read ₹ and names correctly.
export const download = (name: string, csv: string) =>
  save(
    `quietora-${name}-${new Date().toISOString().slice(0, 10)}.csv`,
    ["\ufeff", csv],
    "text/csv;charset=utf-8",
  );
