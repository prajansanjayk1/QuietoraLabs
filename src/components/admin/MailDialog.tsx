import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Mail } from "@/lib/offer-mails";
import { CAREERS_EMAIL } from "@/lib/seo";
import { blankMail, FROM, type From } from "@/lib/people-mail";
import { mailPerson } from "@/lib/submissions.functions";
import type { AdminData } from "./data";
import { full, MailFields } from "./OfferDialogs";
import { Field, isCandidate, Problem, says, Select, type SubmissionRow } from "./shared";

function about(row: SubmissionRow) {
  if (isCandidate(row)) return `Your application${row.role_title ? ` for ${row.role_title}` : ""}`;
  return row.kind === "early_access" ? "Nirata" : "Your message to Quietora Labs";
}

/** Writes to one person. `ready` is a mail that is already written, such as the welcome mail. */
export function MailDialog({
  row,
  data,
  ready,
  onClose,
}: {
  row: SubmissionRow;
  data: AdminData;
  ready?: Mail;
  onClose: () => void;
}) {
  const send = useServerFn(mailPerson);
  const [first] = useState(() => ready ?? blankMail(row.name, about(row)));
  const [mail, setMail] = useState(first);
  const [from, setFrom] = useState<From>(isCandidate(row) ? CAREERS_EMAIL : FROM[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The same text sent twice has the same key, and the mail service sends it once.
  const key = useRef(crypto.randomUUID());
  const change = () => (key.current = crypto.randomUUID());
  const written = mail.subject !== first.subject || mail.text !== first.text;

  function close() {
    if (busy || (written && !window.confirm("Close without sending this mail?"))) return;
    onClose();
  }
  async function go() {
    setBusy(true);
    setError("");
    try {
      const a = await send({
        data: { id: row.id, from, ...mail, key: key.current, welcome: !!ready },
      });
      if (a.ok) {
        data.putPerson(a.row);
        toast.success(`Sent to ${row.email}.`);
        return onClose();
      }
      setError(a.error);
    } catch (e) {
      setError(says(e));
    }
    setBusy(false);
  }

  return (
    <Dialog open onOpenChange={(o) => !o && close()}>
      <DialogContent
        className="max-h-[92dvh] max-w-2xl overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
        onOpenAutoFocus={(e) => {
          // Straight to the empty line under the greeting.
          const box = (e.target as HTMLElement).querySelector("textarea");
          if (ready || !box) return;
          e.preventDefault();
          box.focus();
          const at = box.value.indexOf("\n\n") + 2;
          box.setSelectionRange(at, at);
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">Mail to {row.name}</DialogTitle>
          <DialogDescription className="text-base">{row.email}</DialogDescription>
        </DialogHeader>
        {row.message && !ready && (
          <p className="max-h-32 overflow-y-auto whitespace-pre-wrap border-l-2 border-border pl-4">
            {row.message}
          </p>
        )}
        <Field label="From" hint="Answers come to this address.">
          <Select
            value={from}
            className="w-full"
            onChange={(e) => {
              change();
              setFrom(e.target.value as From);
            }}
          >
            {FROM.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </Select>
        </Field>
        <MailFields
          mail={mail}
          set={(m) => {
            change();
            setMail(m);
          }}
        />
        {error && <Problem>{error}</Problem>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={close} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={go} disabled={busy || !full(mail) || (!written && !ready)}>
            <Send /> {busy ? "Sending" : "Send"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
