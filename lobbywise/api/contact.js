// POST /api/contact
// Receives the "Book a demo" form, saves it to the `leads` table, and emails NOTIFY_EMAIL.

import { readJson, send, onlyPost, clean, isEmail, isPhone, saveRow, notifyTeam } from "./_lib/helpers.js";

export default async function handler(req, res) {
  if (!onlyPost(req, res)) return;

  const body = await readJson(req);

  // Honeypot: bots fill the hidden "website" field. Pretend success, save nothing.
  if (body.website) return send(res, 200, { ok: true, message: "Thanks! We'll be in touch shortly." });

  const lead = {
    name: clean(body.name, 120),
    business_name: clean(body.business, 160),
    email: clean(body.email, 200),
    phone: clean(body.phone, 30) || null,
    call_volume: clean(body.call_volume, 30),
    plan_interest: clean(body.plan, 30),
    message: clean(body.message, 4000),
    source: "website_contact_form",
    page: clean(body.page, 200),
    user_agent: clean(req.headers["user-agent"], 400)
  };

  if (!lead.name || !lead.business_name) return send(res, 400, { error: "Please add your name and business name." });
  if (!isEmail(lead.email)) return send(res, 400, { error: "Please enter a valid email address." });
  if (lead.phone && !isPhone(lead.phone)) return send(res, 400, { error: "Please enter a valid phone number." });

  try {
    await saveRow("leads", lead);

    const note = await notifyTeam(`New demo request: ${lead.business_name}`, [
      `Name: ${lead.name}`,
      `Business: ${lead.business_name}`,
      `Email: ${lead.email}`,
      `Phone: ${lead.phone || "-"}`,
      `Calls/week: ${lead.call_volume}`,
      `Plan: ${lead.plan_interest}`,
      "",
      lead.message || "(no message)"
    ], {
      replyTo: lead.email,
      origin: `https://${req.headers["x-forwarded-host"] || req.headers.host || "lobbywise.com"}`
    });

    if (!note.sent) {
      return send(res, 500, {
        error: note.error || "We couldn't send that. Please email lobbywiseinquire@gmail.com."
      });
    }

    // TODO (optional): push the lead to your CRM here, e.g. HubSpot or GoHighLevel.
    // await pushToCrm(lead);

    return send(res, 200, { ok: true, message: "Thanks! We'll email you within one business day to set up your demo." });
  } catch (err) {
    console.error(err);
    return send(res, 500, { error: "Something went wrong on our side. Please email lobbywiseinquire@gmail.com." });
  }
}
