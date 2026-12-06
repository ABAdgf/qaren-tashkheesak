-- قارن تشخيصك — Supabase schema (optional backend)
-- Run this in the Supabase SQL editor of project lexffvkbiixkyqtlrznc
-- (the same project Qaren uses). The app works without it
-- (localStorage fallback), but Supabase makes reports + leads shared.
--
-- NOTE: this project already has a `leads` table owned by Qaren
-- (course leads), so this app uses `tashkheesak_leads` to avoid a
-- collision. Do NOT rename either table.
--
-- RLS policy: anyone may read APPROVED reports; anyone may insert a
-- pending report or a lead; updates/deletes are dashboard-only
-- (Supabase Auth, owner's login). The site ships no admin PIN:
-- any string in a public repo is public.

create table if not exists public.price_reports (
  id uuid primary key default gen_random_uuid(),
  target text not null,
  lab_centre text,
  price int not null check (price > 0),
  source text,
  name text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.tashkheesak_leads (
  id uuid primary key default gen_random_uuid(),
  target text,
  name text not null,
  phone text not null,
  question text,
  created_at timestamptz not null default now()
);

alter table public.price_reports enable row level security;
alter table public.tashkheesak_leads enable row level security;

-- Public read: only approved reports are visible to visitors.
drop policy if exists "read approved price reports" on public.price_reports;
create policy "read approved price reports" on public.price_reports
  for select using (status = 'approved');

-- Anyone may report a price (it lands as pending, invisible until approved).
drop policy if exists "submit price report" on public.price_reports;
create policy "submit price report" on public.price_reports
  for insert with check (status = 'pending');

-- Anyone may request a price confirmation (a lead).
drop policy if exists "submit tashkheesak lead" on public.tashkheesak_leads;
create policy "submit tashkheesak lead" on public.tashkheesak_leads
  for insert with check (true);

-- Moderation (approve/reject/delete) is done from the Supabase dashboard
-- with the owner's login, NOT from the public site: the site ships no
-- admin PIN (any string in a public repo is public), so the anonymous key
-- must never be able to moderate. Approving a report does NOT change a
-- price — the admin updates data.js after confirming the price.
drop policy if exists "moderate price reports" on public.price_reports;
create policy "moderate price reports" on public.price_reports
  for update to authenticated using (true) with check (true);
drop policy if exists "delete price reports" on public.price_reports;
create policy "delete price reports" on public.price_reports
  for delete to authenticated using (true);

-- Leads (names/phones from price-confirmation requests) are readable only
-- by a logged-in admin in the Supabase dashboard — never by the anon key.
drop policy if exists "read tashkheesak leads" on public.tashkheesak_leads;
create policy "read tashkheesak leads" on public.tashkheesak_leads
  for select to authenticated using (true);

create index if not exists price_reports_status_idx on public.price_reports (status, created_at desc);
create index if not exists tashkheesak_leads_created_idx on public.tashkheesak_leads (created_at desc);
