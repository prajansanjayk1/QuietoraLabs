-- Offer letters written in /admin. Pay and addresses are in here, so nobody but the server
-- (service role) can reach the table: no grants and no policies for anon or authenticated.
create sequence if not exists public.offer_letter_number;

create table if not exists public.offer_letters (
  id uuid primary key default gen_random_uuid(),
  -- QL-2027-003: the year in India, and a number that is never used twice.
  ref text not null unique default 'QL-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('public.offer_letter_number')::text, 3, '0'),
  submission_id uuid references public.submissions (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'sending', 'sent', 'accepted', 'declined', 'withdrawn')),
  -- Everything the letter says. It no longer changes once the letter is sent.
  letter jsonb not null,
  sent_at timestamptz,
  decided_at timestamptz,
  -- The reminder that waits at Resend, so that it can be called off.
  reminder_id text,
  reminder_at timestamptz,
  -- What was done, when and by whom: [{ at, by, what }]
  log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists offer_letters_created_idx on public.offer_letters (created_at desc);

alter table public.offer_letters enable row level security;
revoke all on public.offer_letters from anon, authenticated;
revoke all on sequence public.offer_letter_number from anon, authenticated;
grant all on public.offer_letters to service_role;
grant usage, select on sequence public.offer_letter_number to service_role;
