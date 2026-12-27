import type { Database } from "@/integrations/supabase/types";

export type SubmissionRow = Database["public"]["Tables"]["submissions"]["Row"];

/** The people who applied for a job, apart from everybody else who wrote. */
export function isCandidate(s: SubmissionRow) {
  if (s.kind !== "contact") return false;
  if (s.enquiry_type === "Careers" || s.source_path?.startsWith("/careers")) return true;
  const d = s.details;
  return (
    !!d &&
    typeof d === "object" &&
    ["appliedRole", "resumeUrl", "portfolioUrl", "referenceId"].some((k) => k in d)
  );
}
