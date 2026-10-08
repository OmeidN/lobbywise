-- 003_create_clients_and_call_logs.sql
-- For running receptionists for paying clients:
--   clients     one row per business you serve
--   call_logs   every call your receptionists handle (filled by /api/webhooks/voice)

create table if not exists public.clients (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  business_name      text not null,
  industry           text,
  contact_name       text,
  contact_email      text,
  contact_phone      text,
  business_phone     text,          -- the number callers dial
  receptionist_phone text,          -- the AI number calls forward to
  timezone           text not null default 'America/Los_Angeles',
  plan               text check (plan in ('starter', 'growth', 'custom')),
  monthly_minutes    integer,
  provider           text,          -- 'vapi', 'retell', ...
  provider_agent_id  text,          -- the assistant/agent ID for this client
  status             text not null default 'onboarding'
                     check (status in ('onboarding', 'live', 'paused', 'cancelled')),
  lead_id            uuid references public.leads (id) on delete set null
);

create table if not exists public.call_logs (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  client_id        uuid references public.clients (id) on delete cascade,
  demo_request_id  uuid references public.demo_call_requests (id) on delete set null,
  provider         text,
  provider_call_id text unique,
  direction        text check (direction in ('inbound', 'outbound')),
  from_number      text,
  to_number        text,
  status           text,
  duration_seconds numeric,
  outcome          text,            -- e.g. 'booked', 'message_taken', 'transferred'
  summary          text,
  transcript       text,
  recording_url    text,
  raw              jsonb
);

create index if not exists call_logs_client_idx on public.call_logs (client_id, created_at desc);
