import { useState, type FormEvent } from "react";
import { ChevronDown, Download, Mail, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { text } from "@/lib/offer-fill";
import { mailsOf } from "@/lib/people-mail";
import { WAITLIST_QUESTIONS } from "@/lib/waitlist";
import { waitlistMail } from "@/lib/waitlist-mail";
import { cn } from "@/lib/utils";
import type { AdminData } from "./data";
import { download, toCsv } from "./csv";
import { MailDialog } from "./MailDialog";
import {
  area,
  Ask,
  Facts,
  Field,
  field,
  finds,
  isCandidate,
  Notes,
  PageHead,
  Problem,
  SearchBox,
  says,
  Select,
  when,
  WhatsApp,
  type SubmissionRow,
  type SubmissionStatus,
} from "./shared";

const KIND = {
  early_access: "Nirata waiting list",
  partnership: "Campus",
  contact: "Message",
} as const;
const STATUS: Record<SubmissionStatus, string> = {
  new: "New",
  in_review: "In review",
  responded: "Answered",
  archived: "Archived",
};
export const CANDIDATE_STATUS: Record<SubmissionStatus, string> = {
  new: "New",
  in_review: "In review",
  responded: "Shortlisted",
  archived: "Not taken",
};

export function StatusSelect({ row, data }: { row: SubmissionRow; data: AdminData }) {
  return (
    <Select
      aria-label={`State of ${row.name}`}
      value={row.status}
      className={cn(row.status === "new" && "font-bold")}
      onChange={(e) => void data.setStatus(row, e.target.value as SubmissionStatus)}
    >
      {Object.entries(isCandidate(row) ? CANDIDATE_STATUS : STATUS).map(([k, v]) => (
        <option key={k} value={k}>
          {v}
        </option>
      ))}
    </Select>
  );
}

/** One person in a list. The rest opens under the name. */
export function PersonRow({
  row,
  about,
  data,
  open,
  toggle,
  aside,
  children,
}: {
  row: SubmissionRow;
  about: string;
  data: AdminData;
  open: boolean;
  toggle: () => void;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  const [writing, setWriting] = useState(false);
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 basis-64 cursor-pointer gap-3 text-left"
        >
          <ChevronDown
            className={cn("mt-1 size-5 shrink-0 text-muted-foreground", !open && "-rotate-90")}
          />
          <span className="min-w-0">
            <span className="block truncate text-lg font-bold text-navy">{row.name}</span>
            <span className="block text-muted-foreground">
              {about}, {when(row.created_at)}
            </span>
            {!open && row.message && <span className="line-clamp-1 text-navy">{row.message}</span>}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
          {aside}
          <Button variant="outline" onClick={() => setWriting(true)}>
            <Mail /> Write a mail
          </Button>
          <StatusSelect row={row} data={data} />
        </div>
      </div>
      {open && (
        <div className="space-y-5 pt-4 sm:pl-8">
          {children}
          <SentMails row={row} />
          <Notes key={row.id} row={row} save={(n) => data.saveNotes(row, n)} />
          <div className="flex flex-wrap gap-2">
            <WhatsApp phone={text(row.details, "phone")} />
            <Button variant="outline" className="text-destructive" onClick={() => setAsking(true)}>
              <Trash2 /> Delete
            </Button>
          </div>
        </div>
      )}
      {writing && <MailDialog row={row} data={data} onClose={() => setWriting(false)} />}
      {asking && (
        <Ask
          title={`Delete ${row.name}?`}
          yes="Delete"
          onYes={() => data.remove(row)}
          onClose={() => setAsking(false)}
        >
          What they wrote and your notes are deleted. This can't be undone.
        </Ask>
      )}
    </li>
  );
}

export function Inbox({ data }: { data: AdminData }) {
  const [kind, setKind] = useState<"all" | SubmissionRow["kind"]>("all");
  const [status, setStatus] = useState<"all" | SubmissionStatus>("all");
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const all = data.people.filter((s) => !isCandidate(s));
  const count = (k: string) => (k === "all" ? all : all.filter((s) => s.kind === k)).length;
  const shown = all.filter(
    (s) =>
      (kind === "all" || s.kind === kind) &&
      (status === "all" || s.status === status) &&
      finds(s, typed),
  );

  return (
    <>
      <PageHead title="Inbox">
        <Button
          variant="outline"
          disabled={!shown.length}
          onClick={() => download("inbox", toCsv(shown))}
        >
          <Download /> Export
        </Button>
        <Button onClick={() => setAdding(true)}>
          <Plus /> Add someone
        </Button>
      </PageHead>
      <div className="flex flex-wrap gap-2 pb-4">
        <SearchBox value={typed} onChange={setTyped} />
        <Select
          aria-label="From"
          value={kind}
          onChange={(e) => setKind(e.target.value as typeof kind)}
        >
          <option value="all">Everyone ({count("all")})</option>
          {Object.entries(KIND).map(([k, v]) => (
            <option key={k} value={k}>
              {v} ({count(k)})
            </option>
          ))}
        </Select>
        <Select
          aria-label="State"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">Any state</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
      </div>
      {shown.length === 0 ? (
        <p className="border-t border-border py-6 text-muted-foreground">
          {all.length ? "Nobody fits this search." : "Nobody has written yet."}
        </p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {shown.map((s) => (
            <PersonRow
              key={s.id}
              row={s}
              about={KIND[s.kind]}
              data={data}
              open={open === s.id}
              toggle={() => setOpen(open === s.id ? null : s.id)}
            >
              <Facts
                rows={[
                  ["Email", s.email],
                  ["Phone", text(s.details, "phone")],
                  ["Organisation", s.organization],
                  ["Role", s.role_title],
                  ["About", s.enquiry_type],
                  ["Message", s.message],
                  ...(s.kind === "early_access"
                    ? WAITLIST_QUESTIONS.map((q): [string, string] => [
                        q.ask,
                        text(s.details, q.id),
                      ])
                    : []),
                ]}
              />
              {s.kind === "early_access" && <WelcomeMail row={s} data={data} />}
            </PersonRow>
          ))}
        </ul>
      )}
      {adding && <AddPerson data={data} onClose={() => setAdding(false)} />}
    </>
  );
}

function SentMails({ row }: { row: SubmissionRow }) {
  const mails = mailsOf(row.details);
  if (!mails.length) return null;
  return (
    <div>
      <h2 className="pb-1.5 text-sm font-semibold text-navy">Mails you sent</h2>
      <ul className="divide-y divide-border border-y border-border">
        {mails.map((m) => (
          <li key={m.at} className="py-2">
            <details>
              <summary className="cursor-pointer text-navy">
                <span className="font-semibold">{m.subject}</span>, {when(m.at)}
              </summary>
              <p className="py-2 text-muted-foreground">From {m.from}</p>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WelcomeMail({ row, data }: { row: SubmissionRow; data: AdminData }) {
  const [open, setOpen] = useState(false);
  const sent = text(row.details, "mailed");
  const mail = waitlistMail(row.name, (row.details ?? {}) as Record<string, string>);
  if (sent) return <p>They got the welcome mail on {when(sent)}.</p>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p>They did not get the welcome mail.</p>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Mail /> Send it now
      </Button>
      {open && <MailDialog row={row} data={data} ready={mail} onClose={() => setOpen(false)} />}
    </div>
  );
}

export function AddPerson({
  data,
  candidate = false,
  onClose,
}: {
  data: AdminData;
  candidate?: boolean;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<string>(candidate ? "careers" : "contact");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const details = Object.fromEntries(
      ["phone", "location", "expectedCtc", "notes"].map((k) => [k, get(k)]).filter(([, v]) => v),
    );
    setBusy(true);
    try {
      await data.add({
        kind: kind === "careers" ? "contact" : kind,
        name: get("name"),
        email: get("email"),
        organization: get("organization") || undefined,
        role_title: get("role") || undefined,
        enquiry_type:
          { careers: "Careers", early_access: "Early Access", partnership: "Partnership" }[kind] ??
          "General enquiry",
        message: get("message") || undefined,
        details,
      });
      onClose();
    } catch (e) {
      setError(says(e));
      setBusy(false);
    }
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-h-[92dvh] max-w-xl overflow-y-auto"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">Add someone</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="They are" className="sm:col-span-2">
            <Select value={kind} onChange={(e) => setKind(e.target.value)} className="w-full">
              <option value="careers">A candidate for a job</option>
              <option value="contact">Someone with a message</option>
              <option value="partnership">A campus or partner</option>
              <option value="early_access">On the Nirata waiting list</option>
            </Select>
          </Field>
          <Field label="Name">
            <Input name="name" required maxLength={120} className={field} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" required maxLength={254} className={field} />
          </Field>
          <Field label="Phone">
            <Input name="phone" type="tel" maxLength={30} className={field} />
          </Field>
          {kind === "careers" ? (
            <>
              <Field label="Position">
                <Input
                  name="role"
                  required
                  list="admin-positions"
                  maxLength={120}
                  className={field}
                />
                <datalist id="admin-positions">
                  {data.jobs.map((j) => (
                    <option key={j.id} value={j.title} />
                  ))}
                </datalist>
              </Field>
              <Field label="City">
                <Input name="location" maxLength={120} className={field} />
              </Field>
              <Field label="Pay they expect">
                <Input
                  name="expectedCtc"
                  maxLength={80}
                  placeholder="₹8L a year"
                  className={field}
                />
              </Field>
            </>
          ) : (
            <Field label="Organisation">
              <Input name="organization" maxLength={160} className={field} />
            </Field>
          )}
          <Field label="Message" className="sm:col-span-2">
            <Textarea name="message" rows={2} maxLength={4000} className={area} />
          </Field>
          <Field label="Your notes" className="sm:col-span-2">
            <Textarea name="notes" rows={2} maxLength={4000} className={area} />
          </Field>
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
              Add
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
