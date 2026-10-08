# Lobbywise backend setup

Everything you need to turn the placeholder forms into a working backend lives here.
The site works without any of this: until you add the environment variables, the
`/api` functions just log submissions to Vercel's logs and show a friendly message.

```
backend/
  README.md                                  ← you are here
  migrations/
    001_create_leads.sql                     ← "Book a demo" form submissions
    002_create_demo_call_requests.sql        ← "Call me now" requests + consent record
    003_create_clients_and_call_logs.sql     ← paying clients and every call handled
    004_row_level_security.sql               ← locks tables so only your API can touch them
```

The serverless functions that use these tables are in `/api` at the project root
(Vercel requires that location):

| File | Route | What it does |
|---|---|---|
| `api/contact.js` | `POST /api/contact` | Saves demo requests to `leads`, emails you |
| `api/demo-call.js` | `POST /api/demo-call` | Saves to `demo_call_requests`, triggers an outbound AI call |
| `api/webhooks/voice.js` | `POST /api/webhooks/voice` | Receives end-of-call data from your voice provider into `call_logs` |
| `api/_lib/helpers.js` | (not a route) | Validation, database insert, email notification |
| `api/_lib/voice.js` | (not a route) | Vapi / Retell outbound call adapter |

---

## Step 1: Database (Supabase, ~10 minutes)

The SQL is plain PostgreSQL, so any Postgres host works. These steps use Supabase
because its free tier is enough to start and the API code already talks to it.

1. Create a project at supabase.com.
2. Open **SQL Editor**, then paste and run each file in `migrations/` **in order** (001 → 004).
3. Go to **Project Settings → API** and copy:
   - Project URL → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret; never put it in front-end code)

If you use the Supabase CLI instead, copy the files into `supabase/migrations/`
with timestamp prefixes and run `supabase db push`.

## Step 2: Email notifications (Resend, ~5 minutes)

1. Create an account at resend.com and verify your domain (lobbywise.com).
2. Create an API key → `RESEND_API_KEY`.
3. Set `NOTIFY_EMAIL` to the inbox that should get new leads, and
   `NOTIFY_FROM` to something like `Lobbywise <leads@lobbywise.com>`.

## Step 3: Live demo calls (optional, when your receptionist is ready)

1. Build a demo assistant in Vapi or Retell for each industry (or one general one).
2. Buy or import a phone number in that provider.
3. Set `VOICE_PROVIDER` to `vapi` or `retell`, plus the matching keys and agent IDs
   listed in `.env.example`.
4. In the provider's dashboard, set the end-of-call webhook to
   `https://YOUR-DOMAIN/api/webhooks/voice` and set `VOICE_WEBHOOK_SECRET`.
5. **Before launch, add rate limiting** to `api/demo-call.js` (see the TODO there)
   so the form can't be used to spam-call strangers.

## Step 4: Add the variables in Vercel

Vercel → your project → **Settings → Environment Variables**. Add each value from
`.env.example`, then redeploy. Check **Deployments → Functions → Logs** if a form
returns an error.

## Testing locally

```bash
npm i -g vercel
vercel dev        # serves the site and /api at http://localhost:3000
```

Put your keys in a `.env.local` file (already git-ignored) to test against the real services.

## Compliance reminders

- Automated calls and texts in the US fall under the TCPA. The demo form stores the
  exact consent text and a timestamp in `demo_call_requests`; keep that.
- Some states (including California) require all-party consent to record calls.
  Have your receptionists announce recording at the start of each call.
- For medical clients, use a voice provider that signs a BAA and turn off
  transcript storage you don't need.
