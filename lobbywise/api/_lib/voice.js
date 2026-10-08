// Voice AI provider adapter (placeholder).
// Pick ONE provider, set VOICE_PROVIDER plus its keys in Vercel, and fill in
// the matching branch below. The shape of each request follows the provider's
// "create outbound call" endpoint; double-check their current docs when wiring.

export async function startOutboundCall({ name, phone, industry, requestId }) {
  const provider = (process.env.VOICE_PROVIDER || "").toLowerCase();

  // Pick the assistant/agent you've built for each demo industry.
  // Fill these in with IDs from your provider's dashboard.
  const assistantByIndustry = {
    dental: process.env.DEMO_AGENT_DENTAL,
    "home-services": process.env.DEMO_AGENT_HOME_SERVICES,
    salon: process.env.DEMO_AGENT_SALON,
    legal: process.env.DEMO_AGENT_LEGAL,
    other: process.env.DEMO_AGENT_DEFAULT
  };
  const agentId = assistantByIndustry[industry] || process.env.DEMO_AGENT_DEFAULT;

  if (!provider || !agentId) {
    console.log("[placeholder] would place demo call:", { name, phone, industry, requestId });
    return { placeholder: true, status: "not_configured" };
  }

  if (provider === "vapi") {
    // https://docs.vapi.ai  (POST /call)
    const r = await fetch("https://api.vapi.ai/call", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.VAPI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        assistantId: agentId,
        phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,
        customer: { number: phone, name },
        metadata: { requestId, industry }
      })
    });
    if (!r.ok) throw new Error(`Vapi call failed (${r.status}): ${await r.text()}`);
    const data = await r.json();
    return { status: "started", providerCallId: data.id };
  }

  if (provider === "retell") {
    // https://docs.retellai.com  (POST /v2/create-phone-call)
    const r = await fetch("https://api.retellai.com/v2/create-phone-call", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RETELL_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from_number: process.env.RETELL_FROM_NUMBER,
        to_number: phone,
        override_agent_id: agentId,
        metadata: { requestId, industry, name }
      })
    });
    if (!r.ok) throw new Error(`Retell call failed (${r.status}): ${await r.text()}`);
    const data = await r.json();
    return { status: "started", providerCallId: data.call_id };
  }

  // Add other providers (Bland, Synthflow, Twilio + your own agent, etc.) here.
  throw new Error(`Unknown VOICE_PROVIDER "${provider}"`);
}
