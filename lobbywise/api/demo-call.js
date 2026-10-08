// POST /api/demo-call
// "Call me now" form. Saves the request to `demo_call_requests`, then asks your
// voice AI provider to place an outbound call to the visitor.
// Until VOICE_PROVIDER is configured it only logs and returns success.

import { readJson, send, onlyPost, clean, isPhone, toE164, saveRow, notifyTeam } from "./_lib/helpers.js";
import { startOutboundCall } from "./_lib/voice.js";

const ALLOWED_INDUSTRIES = ["dental", "home-services", "salon", "legal", "other"];

export default async function handler(req, res) {
  if (!onlyPost(req, res)) return;

  const body = await readJson(req);
  const name = clean(body.name, 80);
  const phone = clean(body.phone, 30);
  const industry = ALLOWED_INDUSTRIES.includes(body.industry) ? body.industry : "other";

  if (!name) return send(res, 400, { error: "Please add your first name." });
  if (!isPhone(phone)) return send(res, 400, { error: "Please enter a valid mobile number." });
  if (body.consent !== true) return send(res, 400, { error: "Please check the consent box so we can call you." });

  const phoneE164 = toE164(phone);

  // TODO: add rate limiting before going live (e.g. Upstash Ratelimit or Vercel KV),
  // keyed by IP and phone number, so nobody can use this form to spam-call people.

  try {
    const saved = await saveRow("demo_call_requests", {
      name,
      phone_e164: phoneE164,
      industry,
      consent: true,
      consent_text: "I agree to receive one automated demo call and text from Lobbywise at this number. Message and data rates may apply.",
      ip_address: clean(req.headers["x-forwarded-for"], 100),
      user_agent: clean(req.headers["user-agent"], 400),
      status: "queued"
    });

    const call = await startOutboundCall({ name, phone: phoneE164, industry, requestId: saved && saved.id });

    await notifyTeam(`Demo call requested: ${name}`, [
      `Name: ${name}`,
      `Phone: ${phoneE164}`,
      `Industry: ${industry}`,
      `Call status: ${call.placeholder ? "placeholder (voice provider not configured)" : call.status}`
    ]);

    return send(res, 200, {
      ok: true,
      message: call.placeholder
        ? "Thanks! Live demo calls are coming soon. We'll reach out to schedule one."
        : `Calling you now, ${name}. Pick up and say hello!`
    });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: "We couldn't start the call. Please try again or email lobbywiseinquire@gmail.com." });
  }
}
