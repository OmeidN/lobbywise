-- 002_create_demo_call_requests.sql
-- "Call me now" requests from the hero section (/api/demo-call).
-- Consent text and timestamp are stored for TCPA record-keeping.

create table if not exists public.demo_call_requests (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  name             text not null,
  phone_e164       text not null,
  industry         text not null default 'other'
                   check (industry in ('dental', 'home-services', 'salon', 'legal', 'other')),
  consent          boolean not null,
  consent_text     text not null,
  ip_address       text,
  user_agent       text,
  status           text not null default 'queued'
                   check (status in ('queued', 'calling', 'completed', 'failed', 'no_answer')),
  provider_call_id text,
  lead_id          uuid references public.leads (id) on delete set null
);

create index if not exists demo_calls_created_at_idx on public.demo_call_requests (created_at desc);
create index if not exists demo_calls_phone_idx on public.demo_call_requests (phone_e164);
