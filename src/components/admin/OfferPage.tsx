import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useBlocker } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, Copy, Download, Plus, Save, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { asKind, fillLetter, isUsualSplit, openingOf, splitPay, text } from "@/lib/offer-fill";
import { KINDS, letterSchema, rupees, today, type Kind, type Letter } from "@/lib/offer-letter";
import type { Decision } from "@/lib/offer-mails";
import { deleteOffer, downloadOffer, saveOffer, type Offer } from "@/lib/offers.functions";
import { cn } from "@/lib/utils";
import { save as saveFile } from "./csv";
import type { AdminData } from "./data";
import { DecideDialog, SendDialog } from "./OfferDialogs";
import { isLate, offerState } from "./Offers";
import { area, Ask, Facts, Field, field, Problem, says, Select, when } from "./shared";

const LetterPreview = lazy(() => import("./LetterPreview"));
type Go = (to: { offer?: string; from?: string; copy?: string }, replace?: boolean) => void;

/** One offer letter: the form on the left while it is a draft, the letter itself on the right. */
export function OfferPage({
  data,
  offer,
  from,
  copy,
  go,
  onBorn,
}: {
  data: AdminData;
  offer: Offer | null;
  from: string | undefined;
  copy: string | undefined;
  go: Go;
  onBorn: (id: string) => void;
}) {
  const source = data.offers.find((o) => o.id === copy);
  const submission = offer?.submission_id ?? source?.submission_id ?? from ?? null;
  const person = data.people.find((s) => s.id === submission) ?? null;
  const opening = person && openingOf(person, data.jobs);

  const [letter, setLetter] = useState<Letter>(() => {
    if (offer) return offer.letter;
    const last = data.offers[0]?.letter;
    const fresh = fillLetter(person, opening, {
      signer: last?.signer ?? "Prajan",
      title: last?.title ?? "Founder",
    });
    return source ? { ...source.letter, date: fresh.date, replyBy: fresh.replyBy } : fresh;
  });
  const saved = useRef(offer?.letter ?? null);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [dialog, setDialog] = useState<"send" | "delete" | Decision | null>(null);
  const [side, setSide] = useState<"form" | "letter">("form");
  const save = useServerFn(saveOffer);
  const drop = useServerFn(deleteOffer);
  const load = useServerFn(downloadOffer);

  const draft = !offer || offer.status === "draft";
  const checked = useMemo(() => letterSchema.safeParse(letter), [letter]);
  const errors: Record<string, string> = {};
  if (tried && !checked.success)
    for (const i of checked.error.issues) errors[String(i.path[0])] ??= i.message;
  const dirty = draft && JSON.stringify(letter) !== JSON.stringify(saved.current);
  // A letter that was only filled in by us is no loss.
  const [touched, setTouched] = useState(false);
  const leaving = useRef(false);
  useBlocker({
    shouldBlockFn: () =>
      touched &&
      dirty &&
      !leaving.current &&
      !window.confirm("Leave without saving this offer letter?"),
    enableBeforeUnload: () => touched && dirty,
  });

  const set = (change: Partial<Letter>) => {
    setTouched(true);
    setProblem("");
    setLetter((l) => {
      const next = { ...l, ...change };
      // The usual parts follow the pay. Parts that were changed by hand stay as they are.
      if (("pay" in change || "every" in change) && l.kind === "job" && isUsualSplit(l))
        next.parts = splitPay(next);
      return next;
    });
  };

  /** Saves if anything changed, and gives back the offer that the server now has. */
  async function keep(): Promise<Offer | null> {
    setTried(true);
    if (!checked.success) {
      setProblem("Some fields need a look. They are marked below.");
      setSide("form");
      return null;
    }
    if (offer && !dirty) return offer;
    setBusy(true);
    try {
      const a = await save({ data: { id: offer?.id ?? null, submission, letter: checked.data } });
      if (!a.ok) {
        setProblem(a.error);
        return null;
      }
      saved.current = a.offer.letter;
      setLetter(a.offer.letter);
      data.putOffer(a.offer);
      if (!offer) {
        onBorn(a.offer.id);
        leaving.current = true;
        go({ offer: a.offer.id }, true);
      }
      return a.offer;
    } catch (e) {
      setProblem(says(e));
      return null;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    leaving.current = false;
  }, [offer?.id]);

  async function pdf() {
    const o = draft ? await keep() : offer;
    if (!o) return;
    setBusy(true);
    try {
      const a = await load({ data: { id: o.id } });
      if (a.ok)
        saveFile(
          a.name,
          [Uint8Array.from(atob(a.file), (c) => c.charCodeAt(0))],
          "application/pdf",
        );
      else setProblem(a.error);
    } catch (e) {
      setProblem(says(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="pb-5">
        <button
          type="button"
          onClick={() => go({})}
          className="mb-3 flex cursor-pointer items-center gap-2 font-semibold text-navy hover:underline"
        >
          <ArrowLeft className="size-4" /> All offer letters
        </button>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-navy">{letter.name || "New offer letter"}</h1>
            <p
              className={cn(
                "text-muted-foreground",
                offer && isLate(offer) && "font-semibold text-destructive",
              )}
            >
              {offer
                ? `${offer.ref}. ${offerState(offer)}${dirty ? ", with changes that are not saved" : ""}.`
                : "Not saved yet"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={pdf} disabled={busy}>
              <Download /> PDF
            </Button>
            {draft ? (
              <>
                {offer && (
                  <Button
                    variant="outline"
                    className="text-destructive"
                    onClick={() => setDialog("delete")}
                  >
                    <Trash2 /> Delete
                  </Button>
                )}
                <Button
                  variant="outline"
                  disabled={busy || (!!offer && !dirty)}
                  onClick={async () => (await keep()) && toast.success("The draft is saved.")}
                >
                  <Save /> Save draft
                </Button>
                <Button disabled={busy} onClick={async () => (await keep()) && setDialog("send")}>
                  <Send /> Send offer
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => go({ offer: "new", copy: offer.id })}>
                <Copy /> New from this one
              </Button>
            )}
          </div>
        </div>
      </div>
      {problem && (
        <div className="pb-5">
          <Problem>{problem}</Problem>
        </div>
      )}

      {/* On a narrow screen the form and the letter take turns. */}
      <div className="grid grid-cols-2 pb-5 xl:hidden" role="group" aria-label="Show">
        {(["form", "letter"] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={side === s}
            onClick={() => setSide(s)}
            className={cn(
              "h-11 cursor-pointer border-b-2 font-semibold",
              side === s ? "border-navy text-navy" : "border-border text-muted-foreground",
            )}
          >
            {s === "letter" ? "The letter" : draft ? "Details" : "State"}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={cn(side !== "form" && "hidden xl:block")}>
          {draft ? (
            <LetterForm
              letter={letter}
              set={set}
              setLetter={(l) => {
                setTouched(true);
                setLetter(l);
              }}
              errors={errors}
              asked={person ? text(person.details, "expectedCtc") : ""}
              advertised={opening?.salary_range ?? ""}
            />
          ) : (
            <OfferStanding offer={offer} act={setDialog} />
          )}
        </div>
        <div
          className={cn(
            "xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto",
            side !== "letter" && "hidden xl:block",
          )}
        >
          <Suspense fallback={<p className="text-muted-foreground">Loading the letter</p>}>
            <LetterPreview letter={letter} number={offer?.ref ?? `QL-${today().slice(0, 4)}-…`} />
          </Suspense>
        </div>
      </div>

      {dialog === "send" && offer && (
        <SendDialog offer={offer} data={data} onClose={() => setDialog(null)} />
      )}
      {dialog && dialog !== "send" && dialog !== "delete" && offer && (
        <DecideDialog offer={offer} to={dialog} data={data} onClose={() => setDialog(null)} />
      )}
      {dialog === "delete" && offer && (
        <Ask
          title="Delete this draft?"
          yes="Delete"
          onClose={() => setDialog(null)}
          onYes={async () => {
            try {
              const a = await drop({ data: { id: offer.id } });
              if (!a.ok) return void toast.error(a.error);
              leaving.current = true;
              go({});
              data.dropOffer(offer.id);
              toast.success("The draft is deleted.");
            } catch (e) {
              toast.error(says(e));
            }
          }}
        >
          It was never sent. This can't be undone.
        </Ask>
      )}
    </>
  );
}

function OfferStanding({ offer, act }: { offer: Offer; act: (w: "send" | Decision) => void }) {
  const open = offer.status === "sent";
  const waiting = open && offer.reminder_at && Date.parse(offer.reminder_at) > Date.now();
  const old = Date.now() - Date.parse(offer.updated_at) > 120000;
  return (
    <div className="space-y-6">
      {open && (
        <div>
          <h2 className="pb-3 text-xl font-bold text-navy">
            What did {offer.letter.name.split(" ")[0]} say?
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => act("accepted")}>
              <Check /> Accepted
            </Button>
            <Button variant="outline" onClick={() => act("declined")}>
              <X /> Declined
            </Button>
          </div>
        </div>
      )}
      {offer.status === "sending" && old && (
        <Problem>
          Sending stopped halfway. Send it again: the same mail never goes out twice.
        </Problem>
      )}
      <Facts
        rows={[
          ["Sent to", offer.letter.email],
          ["Sent", offer.sent_at && when(offer.sent_at)],
          ["Reminder", waiting ? `Goes out ${when(offer.reminder_at!)}` : ""],
          ["Answered", offer.decided_at && when(offer.decided_at)],
        ]}
      />
      <div>
        <h2 className="pb-3 text-xl font-bold text-navy">What happened</h2>
        <ol className="divide-y divide-border border-y border-border">
          {[...offer.log].reverse().map((l, i) => (
            <li key={i} className="py-2">
              <span className="block text-navy">{l.what}</span>
              <span className="block text-sm text-muted-foreground">
                {when(l.at)}, {l.by}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap gap-2">
        {(open || (offer.status === "sending" && old)) && (
          <Button variant="outline" onClick={() => act("send")} disabled={isLate(offer)}>
            <Send /> Send it again
          </Button>
        )}
        {(open || offer.status === "accepted") && (
          <Button variant="outline" className="text-destructive" onClick={() => act("withdrawn")}>
            Withdraw the offer
          </Button>
        )}
      </div>
    </div>
  );
}

/** An amount in rupees, with its commas while nobody is typing in it. */
function Money({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  return (
    <span className="relative block">
      <span className="absolute left-3 top-2 text-muted-foreground">₹</span>
      <Input
        aria-label={label}
        inputMode="decimal"
        value={typing ?? (value ? value.toLocaleString("en-IN") : "")}
        placeholder="0"
        onFocus={(e) => setTyping(e.target.value)}
        onBlur={() => setTyping(null)}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.,]/g, "");
          setTyping(t);
          onChange(Math.min(1e9, Math.round((Number(t.replaceAll(",", "")) || 0) * 100) / 100));
        }}
        className={cn(field, "pl-8")}
      />
    </span>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-6 first:border-0 first:pt-0">
      <h2 className="pb-4 text-xl font-bold text-navy">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function LetterForm({
  letter: l,
  set,
  setLetter,
  errors,
  asked,
  advertised,
}: {
  letter: Letter;
  set: (change: Partial<Letter>) => void;
  setLetter: (l: Letter) => void;
  errors: Record<string, string>;
  asked: string;
  advertised: string;
}) {
  type Texts = { [K in keyof Letter]: Letter[K] extends string ? K : never }[keyof Letter];
  const line = (
    label: string,
    name: Texts,
    max: number,
    more: Partial<React.ComponentProps<"input">> = {},
  ) => (
    <Field label={label} error={errors[name]}>
      <Input
        name={name}
        value={l[name]}
        maxLength={max}
        onChange={(e) => set({ [name]: e.target.value })}
        className={cn(field, errors[name] && "border-destructive")}
        {...more}
      />
    </Field>
  );
  const date = (label: string, name: "date" | "replyBy" | "start" | "end") =>
    line(label, name, 10, { type: "date" });
  const count = (label: string, name: "probation" | "notice" | "leave", max: number) => (
    <Field label={label} error={errors[name]}>
      <Input
        name={name}
        type="number"
        min={0}
        max={max}
        value={l[name] || ""}
        placeholder="0"
        onChange={(e) =>
          set({ [name]: Math.min(max, Math.max(0, Math.round(Number(e.target.value) || 0))) })
        }
        className={field}
      />
    </Field>
  );
  const pay = l.kind === "job" ? "Salary" : l.kind === "internship" ? "Stipend" : "Fee";
  const sum = Math.round(l.parts.reduce((a, p) => a + p.amount, 0) * 100) / 100;
  const part = (i: number, change: Partial<Letter["parts"][number]>) =>
    set({ parts: l.parts.map((p, n) => (n === i ? { ...p, ...change } : p)) });
  const known = [
    asked && asked !== "Not specified" && `They expect ${asked}.`,
    advertised && `The opening says ${advertised}.`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <Group title="Who and what">
        {line("Name", "name", 80)}
        {line("Email", "email", 254, { type: "email" })}
        <Field label="Address" hint="Can stay empty" className="sm:col-span-2">
          <Textarea
            name="address"
            rows={2}
            maxLength={240}
            value={l.address}
            onChange={(e) => set({ address: e.target.value })}
            className={area}
          />
        </Field>
        <Field label="Kind of offer">
          <Select
            name="kind"
            value={l.kind}
            onChange={(e) => setLetter(asKind(l, e.target.value as Kind))}
            className="w-full"
          >
            {Object.entries(KINDS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
        {line("Position", "role", 100)}
        {line("Type", "basis", 40, { placeholder: KINDS[l.kind] })}
        {line("Team", "team", 80)}
        {line("Place of work", "place", 100)}
        {line("Working hours", "hours", 100)}
        {line(l.kind === "contract" ? "Contact" : "Reports to", "manager", 80)}
      </Group>

      <Group title="Dates">
        {date("First day", "start")}
        {date(l.kind === "job" ? "Last day, if there is one" : "Last day", "end")}
        {date("Date of the letter", "date")}
        {date("Last day to answer", "replyBy")}
      </Group>

      <Group title={pay}>
        <Field label="Amount" error={errors["pay"]} hint={known}>
          <Money label="Amount" value={l.pay} onChange={(n) => set({ pay: n })} />
        </Field>
        <Field label="For">
          <Select
            name="every"
            value={l.every}
            onChange={(e) => set({ every: e.target.value as Letter["every"] })}
            className="w-full"
          >
            <option value="year">A year</option>
            <option value="month">A month</option>
            <option value="total">All of it</option>
          </Select>
        </Field>
        <div className="space-y-2 sm:col-span-2">
          {l.parts.map((p, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)_2.5rem] gap-2">
              <Input
                aria-label={`Part ${i + 1}`}
                value={p.name}
                maxLength={60}
                onChange={(e) => part(i, { name: e.target.value })}
                className={field}
              />
              <Money
                label={`Amount of part ${i + 1}`}
                value={p.amount}
                onChange={(n) => part(i, { amount: n })}
              />
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10"
                aria-label={`Remove ${p.name || "this part"}`}
                onClick={() => set({ parts: l.parts.filter((_, n) => n !== i) })}
              >
                <X />
              </Button>
            </div>
          ))}
          {l.parts.length > 0 && sum !== l.pay && (
            <p className="font-medium text-destructive">
              The parts add up to {rupees(sum)}, and the {pay.toLowerCase()} is {rupees(l.pay)}.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {l.parts.length < 10 && (
              <Button
                variant="outline"
                onClick={() =>
                  set({ parts: [...l.parts, { name: "", amount: Math.max(0, l.pay - sum) }] })
                }
              >
                <Plus /> Add a part
              </Button>
            )}
            {l.every !== "total" && l.pay >= 1200 && !isUsualSplit(l) && (
              <Button variant="outline" onClick={() => set({ parts: splitPay(l) })}>
                Use the usual parts
              </Button>
            )}
          </div>
        </div>
        <Field
          label="More about pay"
          className="sm:col-span-2"
          hint="A bonus, equity, or when it is paid"
        >
          <Input
            name="payNote"
            value={l.payNote}
            maxLength={300}
            onChange={(e) => set({ payNote: e.target.value })}
            className={field}
          />
        </Field>
      </Group>

      <Group title="Terms">
        {l.kind === "job" && count("Probation, in months", "probation", 12)}
        {count("Notice, in days", "notice", 180)}
        {l.kind === "job" && count("Paid leave, days a year", "leave", 60)}
        <Field label="Also agreed" className="sm:col-span-2" hint="One on each line">
          <Textarea
            name="extra"
            rows={3}
            value={l.extra}
            maxLength={2000}
            onChange={(e) => set({ extra: e.target.value })}
            className={area}
          />
        </Field>
      </Group>

      <Group title="Signature">
        {line("Your name", "signer", 80)}
        {line("Your designation", "title", 80)}
      </Group>
    </div>
  );
}
