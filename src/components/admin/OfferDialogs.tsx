import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Paperclip, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { firstName } from "@/lib/offer-letter";
import {
  offerMail,
  reminderMail,
  reminderTime,
  statusMail,
  type Decision,
  type Mail,
} from "@/lib/offer-mails";
import { decideOffer, sendOffer, type Answer, type Offer } from "@/lib/offers.functions";
import { CAREERS_EMAIL } from "@/lib/seo";
import type { AdminData } from "./data";
import { area, Field, field, Problem, says, when } from "./shared";

export function MailFields({ mail, set }: { mail: Mail; set: (m: Mail) => void }) {
  return (
    <>
      <Field label="Subject">
        <Input
          value={mail.subject}
          maxLength={200}
          onChange={(e) => set({ ...mail, subject: e.target.value })}
          className={field}
        />
      </Field>
      <Field label="Mail">
        <Textarea
          value={mail.text}
          maxLength={8000}
          rows={12}
          onChange={(e) => set({ ...mail, text: e.target.value })}
          className={area}
        />
      </Field>
    </>
  );
}

function Tick({
  on,
  set,
  children,
}: {
  on: boolean;
  set: (on: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => set(e.target.checked)}
        className="mt-1 size-4 accent-navy"
      />
      <span>{children}</span>
    </label>
  );
}

export const full = (m: Mail) => m.subject.trim() !== "" && m.text.trim() !== "";

/** Runs one of the two calls below and shows how it went. */
function useAction(data: AdminData, onClose: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(call: () => Promise<Answer>, close = true) {
    setBusy(true);
    setError("");
    try {
      const a = await call();
      if (a.ok) {
        data.putOffer(a.offer);
        toast.success(a.note ?? "Done.", { duration: 8000 });
        void data.reloadPeople();
        if (close) return onClose();
      } else {
        setError(a.error);
        void data.reloadOffers();
      }
    } catch (e) {
      setError(says(e));
      void data.reloadOffers();
    }
    setBusy(false);
  }
  return { busy, error, run };
}

export function SendDialog({
  offer,
  data,
  onClose,
}: {
  offer: Offer;
  data: AdminData;
  onClose: () => void;
}) {
  const l = offer.letter;
  const send = useServerFn(sendOffer);
  const [mail, setMail] = useState(() => offerMail(l));
  const [copy, setCopy] = useState(true);
  const [remind, setRemind] = useState(true);
  const { busy, error, run } = useAction(data, onClose);
  const at = offer.reminder_id ? null : reminderTime(l.replyBy);
  const go = (test: boolean) =>
    run(
      () =>
        send({
          data: { id: offer.id, mail, copy, remind: remind && !!at, test, seen: offer.updated_at },
        }),
      !test,
    );

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent
        className="max-h-[92dvh] max-w-2xl overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">Send the offer to {l.name}</DialogTitle>
          <DialogDescription className="text-base">
            To {l.email}, from {l.signer} at {CAREERS_EMAIL}
          </DialogDescription>
        </DialogHeader>
        <MailFields mail={mail} set={setMail} />
        <p className="flex items-center gap-2 text-navy">
          <Paperclip className="size-4" /> The offer letter goes with it as a PDF.
        </p>
        <div className="space-y-2">
          {at && (
            <Tick on={remind} set={setRemind}>
              Remind {firstName(l.name)} on {when(at)} if there is no answer
            </Tick>
          )}
          <Tick on={copy} set={setCopy}>
            Send a copy to {CAREERS_EMAIL}
          </Tick>
        </div>
        {at && remind && (
          <details>
            <summary className="cursor-pointer font-semibold text-navy">Read the reminder</summary>
            <p className="mt-2 whitespace-pre-wrap border-l-2 border-border pl-4">
              {reminderMail(l).text}
            </p>
            <p className="mt-2 text-muted-foreground">
              Mark the offer as accepted or declined when they answer. That calls the reminder off.
            </p>
          </details>
        )}
        {error && <Problem>{error}</Problem>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="outline" onClick={() => go(true)} disabled={busy || !full(mail)}>
            Send me a test
          </Button>
          <Button onClick={() => go(false)} disabled={busy || !full(mail)}>
            <Send /> {busy ? "Sending" : "Send offer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const WORDS = {
  accepted: {
    title: "accepted",
    tick: "Send a welcome mail with what we need before the first day",
    yes: "Mark as accepted",
  },
  declined: { title: "declined", tick: "Send a short thank-you", yes: "Mark as declined" },
  withdrawn: { title: "", tick: "Tell them by mail", yes: "Withdraw the offer" },
};

export function DecideDialog({
  offer,
  to,
  data,
  onClose,
}: {
  offer: Offer;
  to: Decision;
  data: AdminData;
  onClose: () => void;
}) {
  const decide = useServerFn(decideOffer);
  const [mail, setMail] = useState(() => statusMail(offer.letter, to));
  const [tell, setTell] = useState(true);
  const { busy, error, run } = useAction(data, onClose);
  const w = WORDS[to];
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent
        className="max-h-[92dvh] max-w-2xl overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">
            {to === "withdrawn"
              ? `Withdraw the offer to ${offer.letter.name}?`
              : `${offer.letter.name} ${w.title}`}
          </DialogTitle>
          <DialogDescription className="text-base">This can't be changed back.</DialogDescription>
        </DialogHeader>
        <Tick on={tell} set={setTell}>
          {w.tick}
        </Tick>
        {tell && <MailFields mail={mail} set={setMail} />}
        {error && <Problem>{error}</Problem>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={to === "withdrawn" ? "destructive" : "default"}
            disabled={busy || (tell && !full(mail))}
            onClick={() =>
              run(() => decide({ data: { id: offer.id, to, mail: tell ? mail : null } }))
            }
          >
            {w.yes}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
