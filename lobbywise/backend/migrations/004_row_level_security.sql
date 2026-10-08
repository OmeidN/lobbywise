-- 004_row_level_security.sql
-- Lock every table down. The /api functions use the service role key, which
-- bypasses RLS, so the website keeps working while the public anon key can't
-- read or write anything.
-- Add specific policies later if you build a client dashboard with Supabase Auth.

alter table public.leads              enable row level security;
alter table public.demo_call_requests enable row level security;
alter table public.clients            enable row level security;
alter table public.call_logs          enable row level security;

-- No policies are created on purpose: with RLS on and no policies,
-- anon and authenticated users get no access.
