import { useState, type ReactNode } from "react";
import { MessageCircle, Search } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type SubmissionRow = Database["public"]["Tables"]["submissions"]["Row"];
export type SubmissionStatus = Database["public"]["Enums"]["submission_status"];

export const field = "h-10 bg-card text-base md:text-[0.95rem]";
export const area = "bg-card text-base leading-relaxed md:text-[0.95rem]";
export const says = (e: unknown) =>
  e instanceof Error && e.message && !e.message.startsWith("[")
    ? e.message
    : "That didn't work. Please try again.";

export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

/** Links that visitors typed. Only web addresses become links. */
export function webLink(typed: string) {
  const url = /^https?:\/\//i.test(typed)
    ? typed
    : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(typed)
      ? `https://${typed}`
      : "";
  return URL.canParse(url) ? url : null;
}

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

export function finds(s: SubmissionRow, typed: string) {
  const q = typed.trim().toLowerCase();
  if (!q) return true;
  return [s.name, s.email, s.organization, s.role_title, s.message, JSON.stringify(s.details)].some(
    (v) => v?.toLowerCase().includes(q),
  );
}

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
      <h1 className="text-3xl font-bold text-navy">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 cursor-pointer rounded-md border border-input bg-card px-3 text-base text-navy shadow-sm focus-visible:ring-1 focus-visible:ring-ring md:text-[0.95rem]",
        className,
      )}
      {...props}
    />
  );
}

export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-48 flex-1 sm:max-w-xs">
      <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Search"
        placeholder="Search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(field, "pl-9")}
      />
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  error?: string | undefined;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted-foreground">{hint}</span>}
      {error && <span className="mt-1 block text-sm font-medium text-destructive">{error}</span>}
    </label>
  );
}

/** A name on the left and what we know on the right. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {rows.map(
        ([k, v]) =>
          v && (
            <div key={k} className="grid gap-x-6 py-2 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="min-w-0 whitespace-pre-wrap break-words text-navy">{v}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

export function Problem({ children, again }: { children: ReactNode; again?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 border-l-4 border-destructive bg-card py-2 pl-4"
    >
      <p className="text-destructive">{children}</p>
      {again && (
        <Button variant="outline" onClick={again}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function WhatsApp({ phone }: { phone: string }) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return (
    <Button asChild variant="outline">
      <a
        // Ten digits are an Indian number without its country code.
        href={`https://wa.me/${digits.length === 10 ? "91" + digits : digits}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle /> WhatsApp
      </a>
    </Button>
  );
}

export function Notes({
  row,
  save,
}: {
  row: SubmissionRow;
  save: (text: string) => Promise<unknown>;
}) {
  const before =
    ((row.details as Record<string, unknown> | null)?.["notes"] as string | undefined) ?? "";
  const [note, setNote] = useState(before);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <Field label="Your notes" hint="Only administrators see these.">
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className={cn(area, "w-full rounded-md border border-input px-3 py-2 shadow-sm")}
        />
      </Field>
      {note !== before && (
        <Button
          className="mt-2"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await save(note);
            setBusy(false);
          }}
        >
          Save notes
        </Button>
      )}
    </div>
  );
}

export function Ask({
  title,
  children,
  yes,
  onYes,
  onClose,
}: {
  title: string;
  children: ReactNode;
  yes: string;
  onYes: () => Promise<unknown>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">{title}</DialogTitle>
          <DialogDescription className="text-base">{children}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onYes();
              setBusy(false);
              onClose();
            }}
          >
            {yes}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
