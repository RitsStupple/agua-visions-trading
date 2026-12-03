/**
 * Cloudflare Pages Function — POST /api/quote
 * Receives quotation requests from the Agua Visions Trading homepage,
 * validates & sanitizes inputs against injection/spam, and optionally
 * dispatches email notifications via Resend API when RESEND_API_KEY is set.
 */

const sanitizeText = (value, maxLen = 500) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
};

const escapeHtml = (str) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export async function onRequestPost(context) {
  const { request, env } = context;

  const jsonHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  };

  let payload;
  try {
    payload = await request.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new TypeError('Expected a JSON object');
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  // Honeypot anti-bot trap: must remain empty
  if (payload._gotcha) {
    return new Response(JSON.stringify({ ok: true, ignored: true }), {
      status: 200,
      headers: jsonHeaders,
    });
  }

  const fullName = sanitizeText(payload.fullName, 100);
  const organization = sanitizeText(payload.organization, 140);
  const workEmail = sanitizeText(payload.workEmail, 120);
  const interestCategory = sanitizeText(payload.interestCategory, 40) || 'all';
  const quoteNotes = sanitizeText(payload.quoteNotes, 6000);
  const refCode = sanitizeText(payload.refCode, 20) || `#AVT-${Math.floor(1000 + Math.random() * 9000)}`;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (fullName.length < 2 || organization.length < 2 || !emailRegex.test(workEmail)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Please complete all required contact fields.' }),
      { status: 422, headers: jsonHeaders }
    );
  }

  // Optional Resend email delivery when RESEND_API_KEY is configured in Cloudflare Pages env
  if (env && env.RESEND_API_KEY) {
    const recipient = env.QUOTE_TO_EMAIL || 'aguavisions@gmail.com';
    const sender = env.QUOTE_FROM_EMAIL || 'Agua Visions Website <onboarding@resend.dev>';

    const htmlBody = `
      <h2>New Quotation Request (${escapeHtml(refCode)})</h2>
      <p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
      <p><strong>Organization:</strong> ${escapeHtml(organization)}</p>
      <p><strong>Email:</strong> ${escapeHtml(workEmail)}</p>
      <p><strong>Category:</strong> ${escapeHtml(interestCategory)}</p>
      <hr />
      <pre style="font-family:monospace;white-space:pre-wrap;">${escapeHtml(quoteNotes || 'No specific items listed.')}</pre>
    `;

    try {
      const resendResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: sender,
          to: [recipient],
          reply_to: workEmail,
          subject: `[RFQ ${refCode}] ${organization} — Agua Visions Trading`,
          html: htmlBody,
        }),
      });

      if (resendResp.ok) {
        return new Response(
          JSON.stringify({ ok: true, deliveredVia: 'email_api', refCode }),
          { status: 200, headers: jsonHeaders }
        );
      }
    } catch {
      // Fall through cleanly so client still offers 1-click Email/Messenger actions
    }
  }

  return new Response(
    JSON.stringify({ ok: true, deliveredVia: 'client_ready', refCode }),
    { status: 200, headers: jsonHeaders }
  );
}
