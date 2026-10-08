// POST /api/webhooks/voice
// Point your voice provider's "end of call" / status webhook here.
// It stores the call summary in `call_logs` and marks the demo request complete.
// Placeholder until the database env vars are set.

import { readJson, send, onlyPost, saveRow } from "../_lib/helpers.js";

export default async function handler(req, res) {
  if (!onlyPost(req, res)) return;

  // TODO: verify the webhook really came from your provider before trusting it.
  // Vapi: compare the x-vapi-secret header to VOICE_WEBHOOK_SECRET.
  // Retell: verify the x-retell-signature header with their SDK.
  const secret = process.env.VOICE_WEBHOOK_SECRET;
  if (secret && req.headers["x-vapi-secret"] !== secret && !req.headers["x-retell-signature"]) {
    return send(res, 401, { error: "Unauthorized" });
  }

  const event = await readJson(req);

  // Normalize the fields you care about. Adjust these paths to match your provider's payload.
  const call = event.call || event.message?.call || event;
  const row = {
    provider: process.env.VOICE_PROVIDER || "unknown",
    provider_call_id: call.id || call.call_id || null,
    direction: call.type === "inboundPhoneCall" || call.direction === "inbound" ? "inbound" : "outbound",
    from_number: call.customer?.number || call.from_number || null,
    to_number: call.phoneNumber?.number || call.to_number || null,
    status: event.type || event.event || "unknown",
    duration_seconds: call.duration || call.duration_ms / 1000 || null,
    summary: event.message?.analysis?.summary || call.call_analysis?.call_summary || null,
    transcript: event.message?.transcript || call.transcript || null,
    recording_url: event.message?.recordingUrl || call.recording_url || null,
    demo_request_id: call.metadata?.requestId || null,
    raw: event
  };

  try {
    await saveRow("call_logs", row);
    // TODO: update demo_call_requests.status to "completed" for row.demo_request_id
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: "Failed to store call" });
  }
}
