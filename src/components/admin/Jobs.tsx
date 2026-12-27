import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteJobPostingAdmin, saveJobPostingAdmin, type JobPosting } from "@/lib/jobs.functions";
import type { AdminData } from "./data";
import { area, Ask, Field, field, PageHead, Problem, says, Select } from "./shared";

const STATUS = { published: "On the site", draft: "Hidden", closed: "Closed" } as const;

export function Jobs({ data }: { data: AdminData }) {
  const drop = useServerFn(deleteJobPostingAdmin);
  const [editing, setEditing] = useState<JobPosting | "new" | null>(null);
  const [deleting, setDeleting] = useState<JobPosting | null>(null);
  return (
    <>
      <PageHead title="Job openings">
        <Button onClick={() => setEditing("new")}>
          <Plus /> New opening
        </Button>
      </PageHead>
      {data.jobs.length === 0 && (
        <p className="border-t border-border py-6 text-muted-foreground">There are no openings.</p>
      )}
      <ul className="divide-y divide-border border-y border-border">
        {data.jobs.map((j) => (
          <li key={j.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
            <div className="min-w-0 flex-1 basis-72">
              <p className="text-lg font-bold text-navy">{j.title}</p>
              <p className="text-muted-foreground">
                {[j.type, j.location, j.salary_range].filter(Boolean).join(", ")}
              </p>
              <p className="text-navy">
                {STATUS[j.status]},{" "}
                {j.applicant_count === 1 ? "1 applicant" : `${j.applicant_count ?? 0} applicants`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {j.status === "published" && (
                <Button asChild variant="outline">
                  <a
                    href={`/careers/apply?role=${encodeURIComponent(j.slug || j.id)}`}
                    target="_blank"
                    rel="noopener"
                  >
                    <ExternalLink /> See it
                  </a>
                </Button>
              )}
              <Button variant="outline" onClick={() => setEditing(j)}>
                <Pencil /> Edit
              </Button>
              <Button variant="outline" className="text-destructive" onClick={() => setDeleting(j)}>
                <Trash2 /> Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {editing && (
        <JobForm
          job={editing === "new" ? null : editing}
          data={data}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <Ask
          title={`Delete “${deleting.title}”?`}
          yes="Delete"
          onClose={() => setDeleting(null)}
          onYes={async () => {
            try {
              await drop({ data: { id: deleting.id } });
              await data.reloadJobs();
              toast.success("The opening is deleted.");
            } catch (e) {
              toast.error(says(e));
            }
          }}
        >
          It disappears from the careers page. People who applied stay in Candidates.
        </Ask>
      )}
    </>
  );
}

const PRESETS = {
  department: [
    "Core Desktop Engine",
    "Design & Experience",
    "Web & Studio Platform",
    "Quietora Product Lab",
    "Security & Systems",
    "Growth & Operations",
    "Founders Office",
  ],
  location: [
    "Remote (India) / Bengaluru",
    "Remote (India)",
    "Bengaluru (Hybrid)",
    "Flexible Remote",
  ],
  type: ["Full-time", "Part-time", "Internship", "Contract", "Fellowship"],
  experience_level: [
    "Students / Recent Grads",
    "1-2 years",
    "2-5 years",
    "3+ years",
    "5+ years / Staff",
    "Open to all backgrounds",
  ],
};

function JobForm({
  job,
  data,
  onClose,
}: {
  job: JobPosting | null;
  data: AdminData;
  onClose: () => void;
}) {
  const save = useServerFn(saveJobPostingAdmin);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const list = (k: string) =>
      get(k)
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
    setBusy(true);
    setError("");
    try {
      await save({
        data: {
          id: job?.id,
          title: get("title"),
          department: get("department"),
          location: get("location"),
          type: get("type"),
          experience_level: get("experience_level"),
          salary_range: get("salary_range") || undefined,
          summary: get("summary"),
          description: get("description"),
          responsibilities: list("responsibilities"),
          requirements: list("requirements"),
          perks: list("perks"),
          status: get("status"),
        },
      });
      await data.reloadJobs();
      toast.success("The opening is saved.");
      onClose();
    } catch (e) {
      setError(says(e));
      setBusy(false);
    }
  }
  const preset = (label: string, name: keyof typeof PRESETS, first: string, max: number) => (
    <Field label={label}>
      <Input
        name={name}
        required
        minLength={2}
        maxLength={max}
        list={`job-${name}`}
        defaultValue={job?.[name] ?? first}
        className={field}
      />
      <datalist id={`job-${name}`}>
        {PRESETS[name].map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>
    </Field>
  );
  const long = (label: string, name: "responsibilities" | "requirements" | "perks") => (
    <Field label={label} hint="One on each line" className="sm:col-span-2">
      <Textarea name={name} rows={4} defaultValue={job?.[name].join("\n")} className={area} />
    </Field>
  );
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-h-[92dvh] max-w-2xl overflow-y-auto"
        aria-describedby={undefined}
        // A click beside the window must not throw a long text away.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">
            {job ? "Edit opening" : "New opening"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Position" className="sm:col-span-2">
            <Input
              name="title"
              required
              minLength={2}
              maxLength={140}
              defaultValue={job?.title}
              className={field}
            />
          </Field>
          {preset("Team", "department", "", 100)}
          {preset("Place", "location", "Remote (India)", 100)}
          {preset("Type", "type", "Full-time", 60)}
          {preset("Experience", "experience_level", "2-5 years", 60)}
          <Field label="Pay">
            <Input
              name="salary_range"
              maxLength={100}
              placeholder="₹8L - ₹12L a year"
              defaultValue={job?.salary_range}
              className={field}
            />
          </Field>
          <Field label="Careers page">
            <Select name="status" defaultValue={job?.status ?? "published"} className="w-full">
              {Object.entries(STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="In short" className="sm:col-span-2">
            <Textarea
              name="summary"
              required
              minLength={10}
              maxLength={1000}
              rows={2}
              defaultValue={job?.summary}
              className={area}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea
              name="description"
              required
              minLength={20}
              maxLength={6000}
              rows={5}
              defaultValue={job?.description}
              className={area}
            />
          </Field>
          {long("What they will do", "responsibilities")}
          {long("What they need", "requirements")}
          {long("What we offer", "perks")}
          {error && (
            <div className="sm:col-span-2">
              <Problem>{error}</Problem>
            </div>
          )}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
