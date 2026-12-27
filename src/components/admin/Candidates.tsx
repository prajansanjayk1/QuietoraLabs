import { useState } from "react";
import { Download, ExternalLink, FilePlus2, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { text } from "@/lib/offer-fill";
import { download, toCsv } from "./csv";
import type { AdminData } from "./data";
import { AddPerson, CANDIDATE_STATUS, PersonRow } from "./Inbox";
import { offerState } from "./Offers";
import {
  Facts,
  finds,
  isCandidate,
  PageHead,
  SearchBox,
  Select,
  webLink,
  type SubmissionRow,
  type SubmissionStatus,
} from "./shared";

function Links({ row }: { row: SubmissionRow }) {
  const cv = text(row.details, "resumeUrl");
  // An old version of the form wrote down an address where no file ever was.
  const links = [
    ["CV", cv.includes("storage.quietoralabs.com") ? "" : cv],
    ["LinkedIn", text(row.details, "linkedinUrl")],
    ["Portfolio", text(row.details, "portfolioUrl")],
  ].flatMap(([name, typed]) => {
    const url = webLink(typed!);
    return url ? [{ name, url }] : [];
  });
  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map((l) => (
        <Button key={l.name} asChild variant="outline">
          <a href={l.url} target="_blank" rel="noopener noreferrer">
            {l.name === "CV" ? <FileText /> : <ExternalLink />} {l.name}
          </a>
        </Button>
      ))}
      {!links.some((l) => l.name === "CV") && (
        <span className="text-muted-foreground">There is no CV file.</span>
      )}
    </div>
  );
}

export function Candidates({
  data,
  go,
}: {
  data: AdminData;
  go: (to: { offer: string; from?: string }) => void;
}) {
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState<"all" | SubmissionStatus>("all");
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const all = data.people.filter(isCandidate);
  const roleOf = (s: SubmissionRow) =>
    s.role_title || text(s.details, "appliedRole") || "No position named";
  const roles = [...new Set(all.map(roleOf))].sort();
  const shown = all.filter(
    (s) =>
      (role === "all" || roleOf(s) === role) &&
      (status === "all" || s.status === status) &&
      finds(s, typed),
  );

  return (
    <>
      <PageHead title="Candidates">
        <Button
          variant="outline"
          disabled={!shown.length}
          onClick={() => download("candidates", toCsv(shown))}
        >
          <Download /> Export
        </Button>
        <Button onClick={() => setAdding(true)}>
          <Plus /> Add a candidate
        </Button>
      </PageHead>
      <div className="flex flex-wrap gap-2 pb-4">
        <SearchBox value={typed} onChange={setTyped} />
        <Select
          aria-label="Position"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="max-w-full sm:max-w-72"
        >
          <option value="all">Every position ({all.length})</option>
          {roles.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </Select>
        <Select
          aria-label="State"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">Any state</option>
          {Object.entries(CANDIDATE_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      </div>
      {shown.length === 0 ? (
        <p className="border-t border-border py-6 text-muted-foreground">
          {all.length
            ? "Nobody fits this search."
            : "Nobody has applied yet. Applications from the careers page appear here."}
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {shown.map((s) => {
            const offer = data.offers.find((o) => o.submission_id === s.id);
            return (
              <PersonRow
                key={s.id}
                row={s}
                about={roleOf(s)}
                data={data}
                open={open === s.id}
                toggle={() => setOpen(open === s.id ? null : s.id)}
                aside={
                  offer ? (
                    <Button variant="outline" onClick={() => go({ offer: offer.id })}>
                      <FileText /> {offerState(offer)}
                    </Button>
                  ) : (
                    <Button onClick={() => go({ offer: "new", from: s.id })}>
                      <FilePlus2 /> Make offer letter
                    </Button>
                  )
                }
              >
                <Links row={s} />
                <Facts
                  rows={[
                    ["Email", s.email],
                    ["Phone", text(s.details, "phone")],
                    ["Lives in", text(s.details, "location")],
                    ["Wants to work", text(s.details, "workStyle")],
                    ["Experience", text(s.details, "yearsExperience")],
                    ["Notice period", text(s.details, "noticePeriod")],
                    ["Expected pay", text(s.details, "expectedCtc")],
                    ["Why us", s.message],
                    ["A project", text(s.details, "projectHighlight")],
                    ["Reference", text(s.details, "referenceId")],
                  ]}
                />
              </PersonRow>
            );
          })}
        </ul>
      )}
      {adding && <AddPerson data={data} candidate onClose={() => setAdding(false)} />}
    </>
  );
}
