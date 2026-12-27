import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "./admin.server";
import { FROM } from "./people-mail";
import { isCandidate, type SubmissionRow } from "./people";
import { leadSchema, pathwayErrors } from "./lead-schema";
import { cleanAnswers } from "./waitlist";
import { waitlistMail } from "./waitlist-mail";
import type { Database, Json } from "@/integrations/supabase/types";

export type SubmitResult =
  | { ok: true; duplicate?: boolean; mailed?: boolean }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/**
 * Public submission endpoint for early access, partnerships and contact.
 * Validates server-side, drops honeypot hits, dedupes early-access by email,
 * and applies a short per-email cooldown. Writes with the service role so the
 * table never needs a public insert/read policy.
 */
export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }): Promise<SubmitResult> => {
    const parsed = leadSchema.safeParse(data);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
      return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
    }
    const input = parsed.data;
    if (input.website) return { ok: true }; // honeypot: silently ignore bots

    const extra = pathwayErrors(input);
    if (Object.keys(extra).length)
      return { ok: false, error: "Please check the highlighted fields.", fieldErrors: extra };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const since = new Date(Date.now() - 60_000).toISOString();
    const { count } = await supabaseAdmin
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("email", input.email)
      .gte("created_at", since);
    if ((count ?? 0) >= 2)
      return {
        ok: false,
        error: "You've just sent something. Please wait a minute and try again.",
      };

    const joining = input.kind === "early_access";
    const details = joining ? cleanAnswers(input.details ?? {}) : (input.details ?? {});

    const { error } = await supabaseAdmin.from("submissions").insert({
      kind: input.kind,
      name: input.name,
      email: input.email,
      organization: input.organization ?? null,
      role_title: (joining ? details["role"] : input.roleTitle) ?? null,
      enquiry_type: input.enquiryType ?? null,
      message: input.message ?? null,
      details,
      consent: true,
      source_path: input.sourcePath ?? null,
    });
    if (error) {
      if (error.code === "23505") return { ok: true, duplicate: true };
      console.error("submitLead insert failed", error.message);
      return { ok: false, error: "We couldn't save that right now. Please try again shortly." };
    }
    if (!joining) return { ok: true };

    // One mail per address: a second try with the same address stops at the unique index above.
    const { sendMail } = await import("./mail.server");
    const mailed = await sendMail(input.email, waitlistMail(input.name, details));
    if (mailed)
      await supabaseAdmin
        .from("submissions")
        .update({ details: { ...details, mailed: new Date().toISOString() } })
        .eq("kind", "early_access")
        .eq("email", input.email);
    return { ok: true, mailed };
  });

export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    let isAdmin = false;
    try {
      const { data } = await context.supabase.rpc("has_role", {
        _user_id: context.userId,
        _role: "admin",
      });
      if (data) isAdmin = true;
    } catch {
      // Continue to table check
    }

    if (!isAdmin) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: roleRow } = await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", context.userId)
        .eq("role", "admin")
        .maybeSingle();
      if (roleRow) isAdmin = true;
    }

    return { isAdmin, userId: context.userId };
  });

export const listSubmissions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data;
  });

export const updateSubmissionStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["new", "in_review", "responded", "archived"]),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("submissions")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const createSubmissionAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        kind: z.enum(["early_access", "partnership", "contact"]),
        name: z.string().min(1).max(120),
        email: z.string().email().max(254),
        organization: z.string().max(160).optional(),
        role_title: z.string().max(120).optional(),
        enquiry_type: z.string().max(60).optional(),
        message: z.string().max(4000).optional(),
        status: z.enum(["new", "in_review", "responded", "archived"]).default("new"),
        details: z.record(z.string(), z.any()).default({}),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: inserted, error } = await supabaseAdmin
      .from("submissions")
      .insert({
        kind: data.kind,
        status: data.status,
        name: data.name,
        email: data.email.toLowerCase().trim(),
        organization: data.organization || null,
        role_title: data.role_title || null,
        enquiry_type: data.enquiry_type || null,
        message: data.message || null,
        details: data.details,
        consent: true,
        source_path: "/admin (operator created)",
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, data: inserted };
  });

export const deleteSubmissionAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("submissions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateSubmissionDetailsAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        name: z.string().min(1).max(120).optional(),
        email: z.string().email().max(254).optional(),
        organization: z.string().max(160).nullable().optional(),
        role_title: z.string().max(120).nullable().optional(),
        message: z.string().max(4000).nullable().optional(),
        details: z.record(z.string(), z.any()).optional(),
        status: z.enum(["new", "in_review", "responded", "archived"]).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const updates: Database["public"]["Tables"]["submissions"]["Update"] = {
      updated_at: new Date().toISOString(),
    };
    if (data.name !== undefined) updates.name = data.name;
    if (data.email !== undefined) updates.email = data.email.toLowerCase().trim();
    if (data.organization !== undefined) updates.organization = data.organization;
    if (data.role_title !== undefined) updates.role_title = data.role_title;
    if (data.message !== undefined) updates.message = data.message;
    if (data.status !== undefined) updates.status = data.status;
    if (data.details !== undefined) {
      // Added to what is there: a page that is open since yesterday must not wipe newer details.
      const { data: row } = await supabaseAdmin
        .from("submissions")
        .select("details")
        .eq("id", data.id)
        .maybeSingle();
      updates.details = { ...(row?.details as Record<string, Json> | null), ...data.details } as Json;
    }

    const { error } = await supabaseAdmin.from("submissions").update(updates).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Sends a mail that an administrator wrote to someone in the list, and keeps it with them. */
export const mailPerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        from: z.enum(FROM),
        subject: z.string().trim().min(1).max(200),
        text: z.string().trim().min(1).max(8000),
        key: z.string().uuid(),
        /** This is the welcome mail of the waiting list. */
        welcome: z.boolean(),
      })
      .parse(input),
  )
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true; row: SubmissionRow } | { ok: false; error: string }> => {
      await assertAdmin(context.supabase, context.userId);
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { deliver } = await import("./mail.server");
      const find = () =>
        supabaseAdmin.from("submissions").select("*").eq("id", data.id).maybeSingle();
      const { data: person } = await find();
      if (!person) return { ok: false, error: "This person is no longer in the list." };

      const sent = await deliver({
        from: `Prajan from Quietora Labs <${data.from}>`,
        replyTo: data.from,
        to: person.email,
        subject: data.subject,
        text: data.text,
        key: `person-${data.key}`,
      });
      if (!sent.ok) return { ok: false, error: `${sent.error} The mail was not sent.` };

      // Read again, because sending took a moment and somebody may have saved a note.
      const row = (await find()).data ?? person;
      const { data: user } = await supabaseAdmin.auth.admin.getUserById(context.userId);
      const at = new Date().toISOString();
      const before = (row.details ?? {}) as Record<string, Json>;
      const mails = Array.isArray(before["mails"]) ? before["mails"] : [];
      const mail = { at, by: user.user?.email ?? "", from: data.from, subject: data.subject, text: data.text };
      // For a candidate "responded" means shortlisted, and a mail alone doesn't decide that.
      const next = isCandidate(row) ? "in_review" : "responded";
      const { data: after, error } = await supabaseAdmin
        .from("submissions")
        .update({
          details: { ...before, mails: [...mails, mail], ...(data.welcome ? { mailed: at } : {}) },
          status: row.status === "new" || (row.status === "in_review" && next === "responded") ? next : row.status,
          updated_at: at,
        })
        .eq("id", row.id)
        .select("*")
        .single();
      if (error)
        return {
          ok: false,
          error: `The mail was sent to ${person.email}, but it could not be kept here. Don't send it again.`,
        };
      return { ok: true, row: after };
    },
  );
