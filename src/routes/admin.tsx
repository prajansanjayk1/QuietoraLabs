import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Briefcase,
  FileText,
  Globe,
  Inbox as InboxIcon,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";
import { z } from "zod";
import { Candidates } from "@/components/admin/Candidates";
import { useAdminData } from "@/components/admin/data";
import { Inbox } from "@/components/admin/Inbox";
import { Jobs } from "@/components/admin/Jobs";
import { OfferPage } from "@/components/admin/OfferPage";
import { Offers } from "@/components/admin/Offers";
import { isCandidate, Problem, says } from "@/components/admin/shared";
import { SignIn } from "@/components/admin/SignIn";
import { Wordmark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";
import { getAdminStatus } from "@/lib/submissions.functions";
import { cn } from "@/lib/utils";

const VIEWS = {
  inbox: { name: "Inbox", icon: InboxIcon },
  candidates: { name: "Candidates", icon: Users },
  offers: { name: "Offer letters", icon: FileText },
  jobs: { name: "Job openings", icon: Briefcase },
} as const;
type View = keyof typeof VIEWS;

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    view: z.enum(["inbox", "candidates", "offers", "jobs"]).optional().catch(undefined),
    /** The offer that is open, or "new", made for a candidate or from another offer. */
    offer: z.string().optional().catch(undefined),
    from: z.string().optional().catch(undefined),
    copy: z.string().optional().catch(undefined),
  }),
  head: () => {
    const head = pageMeta("Admin", "For the people who run Quietora Labs.");
    return { meta: [...head.meta, { name: "robots", content: "noindex" }] };
  },
  component: AdminPage,
});

type Account = { id: string; email: string };

function AdminPage() {
  // undefined: still looking. null: nobody is signed in.
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const cache = useQueryClient();
  useEffect(() => {
    if (!isSupabaseConfigured) return setAccount(null);
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setAccount((was) => {
        if (was && was.id !== u?.id) cache.removeQueries({ queryKey: ["admin"] });
        return u ? (was?.id === u.id ? was : { id: u.id, email: u.email ?? "" }) : null;
      });
    });
    return () => data.subscription.unsubscribe();
  }, [cache]);

  return (
    <div className="min-h-dvh text-base text-foreground">
      {account === undefined ? (
        <p className="p-10 text-muted-foreground">Loading</p>
      ) : !isSupabaseConfigured ? (
        <div className="mx-auto max-w-lg p-10">
          <Problem>
            The database isn't connected. Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY,
            SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SERVICE_ROLE_KEY in Vercel, then
            deploy again.
          </Problem>
        </div>
      ) : account ? (
        <Gate key={account.id} account={account} />
      ) : (
        <SignIn />
      )}
      <Toaster position="top-center" />
    </div>
  );
}

const signOut = () => void supabase.auth.signOut();

/** Lets administrators in. The server checks it again for every single request. */
function Gate({ account }: { account: Account }) {
  const ask = useServerFn(getAdminStatus);
  const role = useQuery({ queryKey: ["admin", "role", account.id], queryFn: () => ask() });
  if (role.isPending) return <p className="p-10 text-muted-foreground">Loading</p>;
  if (role.data?.isAdmin) return <Panel account={account} />;
  const sql = `insert into public.user_roles (user_id, role) values ('${account.id}', 'admin') on conflict do nothing;`;
  return (
    <div className="mx-auto max-w-xl space-y-5 px-5 py-16">
      <Wordmark />
      <h1 className="pt-4 text-3xl font-bold text-navy">
        {role.error ? "Something went wrong" : "This account is not an administrator"}
      </h1>
      {role.error ? (
        <p>{says(role.error)}</p>
      ) : (
        <>
          <p>
            You are signed in as {account.email}. To let this account in, run this in the Supabase
            SQL editor:
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all border border-border bg-card p-4 text-sm">
            {sql}
          </pre>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {!role.error && (
          <Button variant="outline" onClick={() => void navigator.clipboard.writeText(sql)}>
            Copy
          </Button>
        )}
        <Button onClick={() => void role.refetch()} disabled={role.isFetching}>
          Check again
        </Button>
        <Button variant="outline" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </div>
  );
}

function Panel({ account }: { account: Account }) {
  const { view = "inbox", offer, from, copy } = Route.useSearch();
  const navigate = useNavigate({ from: "/admin" });
  const data = useAdminData(account.email);
  const goOffer = (to: { offer?: string; from?: string; copy?: string }, replace = false) =>
    void navigate({ search: { view: "offers", ...to }, replace });
  const fresh = {
    inbox: data.people.filter((s) => s.status === "new" && !isCandidate(s)).length,
    candidates: data.people.filter((s) => s.status === "new" && isCandidate(s)).length,
    offers: 0,
    jobs: 0,
  };
  const current = data.offers.find((o) => o.id === offer);
  // A new offer keeps its page when saving gives it an id, so nothing on it closes.
  const [born, setBorn] = useState<Record<string, string>>({});
  const page = `new-${from}-${copy}`;

  const items = (Object.keys(VIEWS) as View[]).map((v) => {
    const { name, icon: Icon } = VIEWS[v];
    return (
      <Link
        key={v}
        to="/admin"
        search={{ view: v }}
        aria-current={v === view ? "page" : undefined}
        className={cn(
          "flex flex-1 flex-col items-center gap-1 rounded-md px-1 py-2 text-xs font-semibold md:flex-none md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-base",
          v === view
            ? "bg-white/15 text-white"
            : "text-white/75 hover:bg-white/10 hover:text-white",
        )}
      >
        <Icon className="size-5 shrink-0" />
        <span className="whitespace-nowrap">{name}</span>
        {fresh[v] > 0 && (
          <span className="hidden text-sm text-mint md:ml-auto md:inline">{fresh[v]} new</span>
        )}
      </Link>
    );
  });

  return (
    <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex items-center justify-between bg-navy px-4 py-3 text-white md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:px-3 md:py-6">
        <div className="md:px-3 md:pb-8">
          <Wordmark light />
        </div>
        <nav
          aria-label="Admin"
          className="fixed inset-x-0 bottom-0 z-40 flex gap-1 bg-navy px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:static md:flex-1 md:flex-col md:p-0"
        >
          {items}
        </nav>
        <div className="flex gap-1 md:flex-col">
          <a
            href="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 font-semibold text-white/75 hover:bg-white/10 hover:text-white"
          >
            <Globe className="size-5" /> <span className="sr-only md:not-sr-only">Website</span>
          </a>
          <button
            type="button"
            onClick={signOut}
            title={account.email}
            className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 font-semibold text-white/75 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-5" /> <span className="sr-only md:not-sr-only">Sign out</span>
          </button>
        </div>
      </aside>
      <div className="mx-auto w-full max-w-[88rem] px-5 pb-28 pt-6 md:px-10 md:py-10">
        {data.failed ? (
          <Problem again={() => void data.reload()}>{says(data.failed)}</Problem>
        ) : data.loading ? (
          <p className="text-muted-foreground">
            <RefreshCw className="mr-2 inline size-4 animate-spin" /> Loading
          </p>
        ) : view === "inbox" ? (
          <Inbox data={data} />
        ) : view === "candidates" ? (
          <Candidates data={data} go={goOffer} />
        ) : view === "jobs" ? (
          <Jobs data={data} />
        ) : offer && (current || offer === "new") && !data.offersFailed ? (
          <OfferPage
            key={current ? (born[current.id] ?? current.id) : page}
            data={data}
            offer={current ?? null}
            from={from}
            copy={copy}
            go={goOffer}
            onBorn={(id) => setBorn((b) => ({ ...b, [id]: page }))}
          />
        ) : (
          <Offers data={data} go={goOffer} />
        )}
      </div>
    </div>
  );
}
