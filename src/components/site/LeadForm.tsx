import { useState, type FormEvent } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { leadSchema, pathwayErrors, type LeadKind } from "@/lib/lead-schema";
import { submitLead } from "@/lib/submissions.functions";
import { cn } from "@/lib/utils";

type Field =
  | {
      name: "organization" | "roleTitle";
      label: string;
      required?: boolean;
      placeholder?: string;
      options?: readonly string[];
    }
  | { name: "enquiryType"; label: string; required?: boolean; options: readonly string[] }
  | { name: "message"; label: string; required?: boolean; placeholder?: string }
  | { name: `details.${string}`; label: string; placeholder?: string; options?: readonly string[] };

type FormKind = Exclude<LeadKind, "early_access">;

const successCopy: Record<FormKind, { title: string; body: string }> = {
  partnership: {
    title: "We have your message.",
    body: "A person will read it and write back to the address you gave.",
  },
  contact: {
    title: "We have your message.",
    body: "A person will read it and write back to the address you gave.",
  },
};

export function LeadForm({
  kind,
  fields,
  submitLabel,
  className,
  initial,
}: {
  initial?: Record<string, string> | undefined;
  kind: FormKind;
  fields: Field[];
  submitLabel: string;
  className?: string | undefined;
}) {
  const submit = useServerFn(submitLead);
  const location = useLocation();
  const [values, setValues] = useState<Record<string, string>>(initial ?? {});
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [formError, setFormError] = useState("");
  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const details: Record<string, string> = {};
    for (const [k, v] of Object.entries(values))
      if (k.startsWith("details.") && v) details[k.slice(8)] = v;
    const payload = {
      kind,
      name: values["name"] ?? "",
      email: values["email"] ?? "",
      organization: values["organization"],
      roleTitle: values["roleTitle"],
      enquiryType: values["enquiryType"],
      message: values["message"],
      details,
      consent: consent as true,
      sourcePath: location.pathname,
      website: values["website"],
    };
    const parsed = leadSchema.safeParse(payload);
    const fe: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) fe[String(i.path[0])] = i.message;
    else Object.assign(fe, pathwayErrors(parsed.data));
    setErrors(fe);
    if (Object.keys(fe).length) {
      setFormError("Please check the highlighted fields.");
      return;
    }
    setState("sending");
    setFormError("");
    try {
      const res = await submit({ data: payload });
      if (res.ok) setState("done");
      else {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error);
        setState("error");
      }
    } catch {
      setFormError("Something went wrong on our side. Please try again in a moment.");
      setState("error");
    }
  }

  if (state === "done") {
    const c = successCopy[kind];
    return (
      <div role="status" className={className}>
        <h3 className="text-3xl font-semibold text-navy md:text-4xl">{c.title}</h3>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{c.body}</p>
        <Button
          variant="outline"
          className="mt-7 rounded-full"
          onClick={() => {
            setValues(initial ?? {});
            setConsent(false);
            setState("idle");
          }}
        >
          Write another
        </Button>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${kind}-${k}-err`} className="mt-1.5 text-sm text-destructive">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form noValidate onSubmit={onSubmit} className={cn("space-y-5", className)}>
      <div className="grid gap-5 sm:grid-cols-2">
        {(["name", "email"] as const).map((k) => (
          <div key={k}>
            <Label className="text-base" htmlFor={`${kind}-${k}`}>
              {k === "name" ? "Full name" : "Email"} <span className="text-ocean">*</span>
            </Label>
            <Input
              id={`${kind}-${k}`}
              type={k === "email" ? "email" : "text"}
              autoComplete={k}
              maxLength={k === "name" ? 120 : 254}
              value={values[k] ?? ""}
              onChange={(e) => set(k, e.target.value)}
              aria-invalid={!!errors[k]}
              aria-describedby={errors[k] ? `${kind}-${k}-err` : undefined}
              className="mt-2 h-12 rounded-lg border-navy/25 bg-white text-base"
            />
            {err(k)}
          </div>
        ))}
      </div>
      {fields.map((f) => {
        const id = `${kind}-${f.name}`;
        const key = f.name;
        const required = "required" in f && f.required;
        const label = (
          <Label className="text-base" htmlFor={id}>
            {f.label}{" "}
            {required ? (
              <span className="text-ocean">*</span>
            ) : (
              <span className="text-muted-foreground font-normal">(optional)</span>
            )}
          </Label>
        );
        if ("options" in f && f.options) {
          return (
            <div key={f.name}>
              {label}
              <select
                id={id}
                value={values[key] ?? ""}
                onChange={(e) => set(key, e.target.value)}
                aria-invalid={!!errors[key]}
                className="mt-2 h-12 w-full rounded-lg border border-navy/25 bg-white px-3 text-base focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Choose one</option>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {err(key)}
            </div>
          );
        }
        if (f.name === "message") {
          return (
            <div key={f.name}>
              {label}
              <Textarea
                id={id}
                rows={5}
                maxLength={4000}
                placeholder={f.placeholder}
                value={values["message"] ?? ""}
                onChange={(e) => set("message", e.target.value)}
                aria-invalid={!!errors["message"]}
                className="mt-2 rounded-lg border-navy/25 bg-white text-base"
              />
              {err("message")}
            </div>
          );
        }
        return (
          <div key={f.name}>
            {label}
            <Input
              id={id}
              maxLength={160}
              placeholder={"placeholder" in f ? f.placeholder : undefined}
              value={values[key] ?? ""}
              onChange={(e) => set(key, e.target.value)}
              aria-invalid={!!errors[key]}
              className="mt-2 h-12 rounded-lg border-navy/25 bg-white text-base"
            />
            {err(key)}
          </div>
        );
      })}
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={values["website"] ?? ""}
            onChange={(e) => set("website", e.target.value)}
          />
        </label>
      </div>
      <div>
        <div className="flex items-start gap-3">
          <Checkbox
            id={`${kind}-consent`}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            aria-invalid={!!errors["consent"]}
            className="mt-0.5"
          />
          <Label
            htmlFor={`${kind}-consent`}
            className="text-base font-normal leading-relaxed text-charcoal"
          >
            Quietora Labs may keep these details to reply to me. More in the{" "}
            <Link to="/privacy" className="text-ocean underline underline-offset-2">
              privacy policy
            </Link>
            .
          </Label>
        </div>
        {err("consent")}
      </div>
      {formError && (
        <p role="alert" className="text-destructive">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={state === "sending"} className="w-full sm:w-auto">
        {state === "sending" && <Loader2 className="animate-spin" />} {submitLabel}
      </Button>
    </form>
  );
}
