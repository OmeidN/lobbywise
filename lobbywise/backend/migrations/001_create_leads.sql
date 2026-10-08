-- 001_create_leads.sql
-- Demo requests from the "Book a demo" form (/api/contact).
-- Written for PostgreSQL / Supabase. Run migrations in numeric order.

create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  name           text not null,
  business_name  text not null,
  email          text not null,
  phone          text,
  call_volume    text check (call_volume in ('under-50', '50-200', '200-plus', 'unsure')),
  plan_interest  text check (plan_interest in ('starter', 'growth', 'custom', 'unsure')),
  message        text,
  source         text not null default 'website_contact_form',
  page           text,
  user_agent     text,
  status         text not null default 'new'
                 check (status in ('new', 'contacted', 'demo_booked', 'won', 'lost')),
  notes          text
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_email_idx on public.leads (lower(email));
