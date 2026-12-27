import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Wordmark } from "@/components/site/Logo";
import { Field, field, Problem, says } from "./shared";

export function SignIn() {
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const who = { email: String(f.get("email")).trim(), password: String(f.get("password")) };
    setBusy(true);
    setError("");
    setNotice("");
    // After a sign-in the page hears of it by itself and opens.
    const { error: failed } = joining
      ? await supabase.auth.signUp(who)
      : await supabase.auth.signInWithPassword(who);
    setBusy(false);
    if (failed) return setError(says(failed));
    if (joining) {
      setJoining(false);
      setNotice(
        `The account for ${who.email} is made. Confirm it with the mail you get, then sign in.`,
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-5 py-16">
      <Wordmark />
      <h1 className="mt-10 text-3xl font-bold text-navy">
        {joining ? "Create an account" : "Sign in"}
      </h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {error && <Problem>{error}</Problem>}
        {notice && <p role="status">{notice}</p>}
        <Field label="Email">
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className={field}
          />
        </Field>
        <Field label="Password">
          <Input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={joining ? "new-password" : "current-password"}
            required
            className={field}
          />
        </Field>
        <Button type="submit" disabled={busy} className="h-11 w-full text-base">
          {joining ? "Create account" : "Sign in"}
        </Button>
      </form>
      <button
        type="button"
        onClick={() => {
          setJoining(!joining);
          setError("");
          setNotice("");
        }}
        className="mt-6 cursor-pointer font-semibold text-navy underline underline-offset-4"
      >
        {joining ? "I have an account" : "Create an account"}
      </button>
      {joining && (
        <p className="mt-2 text-muted-foreground">An administrator has to let a new account in.</p>
      )}
    </div>
  );
}
