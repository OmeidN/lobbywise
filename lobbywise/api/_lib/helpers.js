// Shared helpers for the /api functions.
// Files in /api that start with "_" are NOT exposed as routes by Vercel.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{10,20}$/;

export function isEmail(v) {
  return typeof v === "string" && EMAIL_RE.test(v.trim());
}

export function isPhone(v) {
  return typeof v === "string" && PHONE_RE.test(v.trim());
}

// Very small E.164 normalizer for US/CA numbers. Swap for libphonenumber-js if you go international.
export function toE164(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits ? `+${digits}` : null;
}

export function clean(v, max = 2000) {
  return typeof v === "string" ? v.trim().slice(0, max) : null;
}

export async function readJson(req) {
  // Vercel parses JSON bodies automatically when Content-Type is application/json.
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

export function send(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function onlyPost(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    send(res, 405, { error: "Method not allowed" });
    return false;
  }
  return true;
}

/* -------------------------------------------------------------------------
   DATABASE (placeholder)
   Inserts a row through Supabase's REST API when SUPABASE_URL and
   SUPABASE_SERVICE_ROLE_KEY are set. Otherwise it just logs the row so the
   site keeps working before the backend exists.
   Tables are created by the SQL files in /backend/migrations.
   ------------------------------------------------------------------------- */
export async function saveRow(table, row) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.log(`[placeholder] would insert into ${table}:`, JSON.stringify(row));
    return { placeholder: true };
  }

  const r = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify(row)
  });

  if (!r.ok) {
    const text = await r.text();
    throw new Error(`Database insert failed (${r.status}): ${text}`);
  }
  const [saved] = await r.json();
  return saved;
}

/* -------------------------------------------------------------------------
   EMAIL NOTIFICATION
   Posts the lead straight to the inbox in NOTIFY_EMAIL (FormSubmit).
   No API key. The first submission sends that inbox one activation email;
   after it is confirmed, later submissions arrive as normal mail.
   ------------------------------------------------------------------------- */
export async function notifyTeam(subject, lines, options = {}) {
  const to = process.env.NOTIFY_EMAIL || "lobbywiseinquire@gmail.com";
  const origin = options.origin || "https://lobbywise.com";

  const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: origin,
      Referer: origin.endsWith("/") ? origin : `${origin}/`
    },
    body: JSON.stringify({
      _subject: subject,
      _template: "box",
      _captcha: "false",
      _replyto: options.replyTo || undefined,
      message: lines.join("\n")
    })
  });

  const body = await r.json().catch(() => ({}));
  const sent = r.ok && String(body.success) !== "false";
  if (!sent) {
    console.error("Email notification failed:", r.status, body);
    return { sent: false, error: body.message || "We couldn't send that notification." };
  }
  return { sent: true };
}
