import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { WORLDS, pictureOf } from "@/components/nirata/world/worlds";
import { Button } from "@/components/ui/button";
import { pageMeta, nirataCrumbs } from "@/lib/seo";
import { submitLead } from "@/lib/submissions.functions";
import {
  chosen,
  JOIN,
  WAITLIST_PARTS as PARTS,
  waitlistIdentity,
  type Answers,
  type Question,
} from "@/lib/waitlist";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/waitlist")({
  head: () =>
    pageMeta(
      "Join the Nirata waiting list",
      "Tell us about your laptop and what pulls you away, and get Nirata for Windows before everyone else.",
      { brand: "nirata", data: [nirataCrumbs(["Waiting list", "/waitlist"])] },
    ),
  component: Waitlist,
});

const DRAFT = "nirata-waitlist";
const field =
  "mt-3 w-full rounded-lg border border-navy/25 bg-white px-4 text-lg text-navy placeholder:text-navy/40 focus-visible:border-ocean focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ocean aria-invalid:border-destructive";

function Ask({
  q,
  value,
  error,
  set,
}: {
  q: Question;
  value: string;
  error: string | undefined;
  set: (v: string) => void;
}) {
  const problem = error && (
    <p id={`${q.id}-error`} className="mt-2 text-destructive">
      {error}
    </p>
  );
  if (q.kind === "text") {
    const shared = {
      id: q.id,
      value,
      maxLength: 300,
      placeholder: q.placeholder,
      onChange: (e: { target: { value: string } }) => set(e.target.value),
    };
    return (
      <div>
        <label htmlFor={q.id} className="text-lg font-medium text-navy">
          {q.ask}
        </label>
        {q.long ? (
          <textarea {...shared} rows={3} className={cn(field, "py-3")} />
        ) : (
          <input {...shared} className={cn(field, "h-13")} />
        )}
      </div>
    );
  }
  const picked = chosen(value);
  const many = q.kind === "many";
  const toggle = (o: string, on: boolean) =>
    set(many ? q.options.filter((x) => (x === o ? on : picked.includes(x))).join(JOIN) : o);
  return (
    <fieldset aria-describedby={error ? `${q.id}-error` : undefined}>
      <legend className="text-lg font-medium text-navy">
        {q.ask}
        {many && <span className="font-normal text-muted-foreground"> Pick any.</span>}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {q.options.map((o) => (
          <label
            key={o}
            className="cursor-pointer select-none rounded-lg border border-navy/25 bg-white px-4 py-2.5 text-navy transition-colors hover:border-navy has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ocean"
          >
            <input
              type={many ? "checkbox" : "radio"}
              name={q.id}
              checked={picked.includes(o)}
              onChange={(e) => toggle(o, e.target.checked)}
              className="sr-only"
            />
            {o}
          </label>
        ))}
      </div>
      {problem}
    </fieldset>
  );
}

function Waitlist() {
  const submit = useServerFn(submitLead);
  const [step, setStep] = useState(0);
  const [who, setWho] = useState({ name: "", email: "" });
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<null | "mailed" | "saved" | "already">(null);
  const title = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  // What was typed stays in this tab, so going back to read something loses nothing.
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (!d) return;
      setWho(d.who);
      setAnswers(d.answers);
    } catch {
      // No draft, or storage is closed.
    }
  }, []);
  useEffect(() => {
    if (done || (!who.name && !who.email && !Object.keys(answers).length)) return;
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify({ who, answers }));
    } catch {
      // The form works without it.
    }
  }, [who, answers, done]);
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    title.current?.focus({ preventScroll: true });
  }, [step, done]);

  const part = PARTS[step]!;
  const last = step === PARTS.length - 1;
  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setProblem("");
    setStep(to);
  };

  function check() {
    const found: Record<string, string> = {};
    if (step === 0) {
      const r = waitlistIdentity.safeParse(who);
      if (!r.success) for (const i of r.error.issues) found[String(i.path[0])] ??= i.message;
    }
    for (const q of part.questions)
      if (q.required && !answers[q.id]) found[q.id] = "Please choose one";
    if (last && !consent) found["consent"] = "We need your yes to keep your answers";
    return found;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    const found = check();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`#${first}, [name="${first}"]`)?.focus();
      return;
    }
    if (!last) return go(step + 1);
    setSending(true);
    setProblem("");
    try {
      const res = await submit({
        data: {
          kind: "early_access",
          ...who,
          details: answers,
          consent: true,
          sourcePath: "/waitlist",
          website: trap,
        },
      });
      if (!res.ok) {
        setProblem(res.error);
        return;
      }
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {
        // Nothing was kept.
      }
      moved.current = true;
      setDone(res.duplicate ? "already" : res.mailed ? "mailed" : "saved");
    } catch {
      setProblem(
        "Your answers didn't reach us. They're still here, so please try again in a moment.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_40%]">
      <div className="relative h-40 overflow-clip bg-navy sm:h-56 lg:order-2 lg:h-auto">
        <div className="lg:sticky lg:top-0 lg:h-screen">
          {PARTS.map((p, i) => (
            <img
              key={p.scene}
              src={`${pictureOf(p.scene)}.webp`}
              srcSet={`${pictureOf(p.scene)}-s.webp 1280w, ${pictureOf(p.scene)}.webp 2560w`}
              sizes="(min-width: 1024px) 178vh, 100vw"
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              style={{ objectPosition: `${WORLDS[p.scene].side} 50%` }}
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
                (done ? PARTS.length - 1 : step) === i ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-5 pb-24 pt-10 md:px-10 lg:min-h-[calc(100svh-4rem)] lg:pt-16">
        {done ? (
          <div role="status">
            <h1
              ref={title}
              tabIndex={-1}
              className="text-4xl font-semibold leading-tight text-navy outline-none md:text-5xl"
            >
              {done === "already" ? "You were already on the list." : "You're on the list."}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {done === "mailed" &&
                `We've sent a short note to ${who.email.trim()}. If it isn't in your inbox in a minute, look in Promotions and Spam. Move it to Primary or press Not spam, so you don't miss the first build.`}
              {done === "saved" &&
                "Your answers are saved. We'll write to you when there is a build that suits your computer."}
              {done === "already" &&
                "This email address joined earlier, so we kept the first answers. To change them, write to hello@quietoralabs.in."}
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link to="/products/nirata">Read how Nirata works</Link>
            </Button>
          </div>
        ) : (
          <form ref={form} noValidate onSubmit={onSubmit}>
            <p className="text-muted-foreground">
              {step === 0 ? "Nirata waiting list" : `Part ${step + 1} of ${PARTS.length}`}
            </p>
            <div
              role="progressbar"
              aria-label="Progress"
              aria-valuemin={1}
              aria-valuemax={PARTS.length}
              aria-valuenow={step + 1}
              className="mt-3 h-0.5 bg-navy/10"
            >
              <div
                className="h-full origin-left bg-ocean transition-transform duration-500"
                style={{ transform: `scaleX(${(step + 1) / PARTS.length})` }}
              />
            </div>
            <h1
              ref={title}
              tabIndex={-1}
              className="mt-8 text-4xl font-semibold leading-tight text-navy outline-none md:text-5xl"
            >
              {part.title}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">{part.lead}</p>

            <div key={step} className="mt-10 space-y-10">
              {step === 0 &&
                (["name", "email"] as const).map((k) => (
                  <div key={k}>
                    <label htmlFor={k} className="text-lg font-medium text-navy">
                      {k === "name" ? "Your name" : "Your email"}
                    </label>
                    <input
                      id={k}
                      type={k === "email" ? "email" : "text"}
                      autoComplete={k}
                      maxLength={k === "email" ? 254 : 120}
                      value={who[k]}
                      onChange={(e) => setWho((w) => ({ ...w, [k]: e.target.value }))}
                      aria-invalid={!!errors[k]}
                      aria-describedby={errors[k] ? `${k}-error` : undefined}
                      className={cn(field, "h-13")}
                    />
                    {errors[k] && (
                      <p id={`${k}-error`} className="mt-2 text-destructive">
                        {errors[k]}
                      </p>
                    )}
                  </div>
                ))}
              {part.questions.map((q) => (
                <Ask
                  key={q.id}
                  q={q}
                  value={answers[q.id] ?? ""}
                  error={errors[q.id]}
                  set={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                />
              ))}
              {last && (
                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-lg leading-relaxed text-navy">
                    <input
                      id="consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      aria-invalid={!!errors["consent"]}
                      className="mt-1.5 size-5 shrink-0 accent-[var(--navy)]"
                    />
                    <span>
                      Quietora Labs may keep these answers and write to me about Nirata. I can ask
                      to be removed at any time. The{" "}
                      <Link to="/privacy" className="underline underline-offset-4">
                        privacy policy
                      </Link>{" "}
                      has the details.
                    </span>
                  </label>
                  {errors["consent"] && (
                    <p className="mt-2 text-destructive">{errors["consent"]}</p>
                  )}
                </div>
              )}
            </div>
            <div aria-hidden className="absolute -left-[9999px] size-0 overflow-hidden">
              <label>
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                />
              </label>
            </div>

            {problem && (
              <p role="alert" className="mt-8 text-lg text-destructive">
                {problem}
              </p>
            )}
            <div className="mt-12 flex items-center gap-6">
              <Button type="submit" size="lg" disabled={sending}>
                {sending && <Loader2 className="animate-spin" />}
                {last ? "Join the list" : "Continue"}
              </Button>
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => go(step - 1)}
                  className="cursor-pointer text-lg text-muted-foreground underline-offset-4 hover:text-navy hover:underline"
                >
                  Back
                </button>
              )}
              {step > 0 && !last && (
                <span className="ml-auto text-sm text-muted-foreground">
                  You can leave anything empty
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
