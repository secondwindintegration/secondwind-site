// Thank-you email for a verified enquiry. Never throws: a failure here must
// not affect the form submission or Jake's existing Web3Forms notification.
//
// Env (set in Netlify, never in this file):
//   RESEND_API_KEY     required to send. If it is missing, we log and stop.
//   AUTOREPLY_FROM     optional. Default: Jake McGrath <jake@secondwindintegration.com>
//   AUTOREPLY_REPLY_TO optional. Default: jake@secondwindintegration.com

import { createHash } from 'node:crypto';

export const BOOKING_URL = 'https://calendly.com/jake-secondwindintegration/30min';
export const PHONE_DISPLAY = '0417 813 548';
export const PHONE_TEL = '0417813548';
export const OWNER_EMAIL = 'jake@secondwindintegration.com';
export const SITE_URL = 'https://secondwindintegration.com';
export const SITE_DISPLAY = 'secondwindintegration.com';
export const LOGO_URL = `${SITE_URL}/img/email-logo.png`;
export const ABN = '39 445 477 450';
export const DEFAULT_FROM = `Jake McGrath <${OWNER_EMAIL}>`;

export const ENQUIRY_SOURCES = new Set(['techcheck', 'contact', 'start']);
export const ENQUIRY_FORMS = new Set(['techcheck-enquiry', 'contact-enquiry', 'start-enquiry']);

const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim();
  if (!email || email.length > 254) return null;
  if (/[\s,;<>()\\"]/.test(email)) return null;
  if (!EMAIL.test(email)) return null;
  return email;
}

export function firstName(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim();
  const first = cleaned.split(/\s+/)[0] || '';
  return first.slice(0, 40);
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isHoneypot(data) {
  if (!data || typeof data !== 'object') return false;
  const company = data.company;
  return typeof company === 'string' && company.trim() !== '';
}

export function isSpamFlagged(data) {
  if (!data || typeof data !== 'object') return false;
  const flag = data.spam;
  return flag === true || flag === 'true' || flag === '1';
}

export function isEnquiry(data) {
  if (!data || typeof data !== 'object') return false;
  const source = String(data.source || '').trim();
  const formName = String(data['form-name'] || data.form_name || '').trim();
  if (source && ENQUIRY_SOURCES.has(source)) return true;
  if (formName && ENQUIRY_FORMS.has(formName)) return true;
  return false;
}

export function recipientFrom(data) {
  if (!data || typeof data !== 'object') return null;
  return normalizeEmail(data.email) || normalizeEmail(data.contact);
}

// The number they gave us, tidied for display. Only digits, spaces, + ( ) - survive.
export function phoneFrom(data) {
  if (!data || typeof data !== 'object' || typeof data.phone !== 'string') return '';
  const cleaned = data.phone.replace(/[^0-9+()\s-]/g, '').replace(/\s+/g, ' ').trim();
  return /\d{6,}/.test(cleaned.replace(/\D/g, '')) ? cleaned.slice(0, 24) : '';
}

// Jake's email signature. The same HTML is in tools/email-signature.html for his own email app.
export function signatureHtml({ withNotice = false } = {}) {
  const a = 'color:#0e6b5c;text-decoration:none;';
  const notice = withNotice
    ? `<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#8a8f98;">You're getting this because you sent an enquiry at ${SITE_DISPLAY}. Second Wind Integration · ABN ${ABN}</p>`
    : '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <tr>
    <td style="padding:0 14px 0 0;vertical-align:top;"><img src="${LOGO_URL}" width="44" height="44" alt="Second Wind Integration" style="display:block;border:0;border-radius:10px;"></td>
    <td style="padding:0 0 0 14px;border-left:2px solid #0e6b5c;vertical-align:top;font-size:14px;line-height:1.5;color:#1b1d22;">
      <b style="font-size:16px;">Jake McGrath</b><br>
      <span style="color:#555b65;">Founder, Second Wind Integration</span><br>
      <a href="tel:${PHONE_TEL}" style="${a}">${PHONE_DISPLAY}</a> &nbsp;·&nbsp; <a href="mailto:${OWNER_EMAIL}" style="${a}">${OWNER_EMAIL}</a><br>
      <a href="${SITE_URL}" style="${a}">${SITE_DISPLAY}</a>
    </td>
  </tr>
</table>${notice}`;
}

export function buildMessage(data) {
  const name = firstName(data && data.name);
  const phone = phoneFrom(data);
  const hello = name ? `Hi ${name},` : 'Hi there,';
  const subject = name ? `Thanks ${name}, I'll give you a ring` : "Thanks for getting in touch, I'll give you a ring";
  const ring = phone
    ? `Thanks for getting in touch. I'll give you a ring on ${phone} within one business day. If another time suits you better, just reply to this email and let me know.`
    : "Thanks for getting in touch. I'll give you a ring within one business day. If another time suits you better, just reply to this email and let me know.";
  const check = "When I ring, we can just have a chat about your business and see where we could save you some time. No pressure.";
  const text = [
    hello,
    '',
    ring,
    '',
    check,
    '',
    'Rather pick a time yourself? Choose one that suits here:',
    BOOKING_URL,
    '',
    'Talk soon,',
    'Jake',
    '',
    '--',
    'Jake McGrath',
    'Founder, Second Wind Integration',
    `${PHONE_DISPLAY} · ${OWNER_EMAIL}`,
    SITE_DISPLAY,
    '',
    `You're getting this because you sent an enquiry at ${SITE_DISPLAY}. Second Wind Integration · ABN ${ABN}`,
    '',
  ].join('\n');

  const p = 'margin:0 0 16px;';
  const html = `<!DOCTYPE html>
<html lang="en-AU">
<body style="margin:0;padding:0;background:#ffffff;color:#1b1d22;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:18px;line-height:1.5;">
  <div style="max-width:560px;padding:24px;">
    <p style="${p}">${escapeHtml(hello)}</p>
    <p style="${p}">${escapeHtml(ring)}</p>
    <p style="${p}">${escapeHtml(check)}</p>
    <p style="${p}">Rather pick a time yourself? <a href="${BOOKING_URL}" style="color:#0e6b5c;">Choose one that suits here</a>.</p>
    <p style="margin:24px 0 20px;">Talk soon,<br>Jake</p>
    <div style="border-top:1px solid #e3e6ea;padding-top:20px;">
${signatureHtml({ withNotice: true })}
    </div>
  </div>
</body>
</html>`;

  return { subject, text, html };
}

function envLine(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || /[\r\n]/.test(trimmed) || trimmed.length > 200) return fallback;
  return trimmed;
}

export function decide(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { send: false, reason: 'empty' };
  if (isSpamFlagged(data) || isHoneypot(data)) return { send: false, reason: 'spam' };
  if (!isEnquiry(data)) return { send: false, reason: 'not-enquiry' };
  const email = recipientFrom(data);
  if (!email) return { send: false, reason: 'no-email' };
  return { send: true, email, message: buildMessage(data) };
}

export async function sendAutoreply({ data, env, fetchImpl }) {
  try {
    const decision = decide(data);
    if (!decision.send) return { ok: true, sent: false, reason: decision.reason };

    const apiKey = env && typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : '';
    if (!apiKey) {
      console.error('autoresponder: RESEND_API_KEY is not set, so no thank-you email was sent');
      return { ok: true, sent: false, reason: 'no-api-key' };
    }

    const from = envLine(env.AUTOREPLY_FROM, DEFAULT_FROM);
    const replyTo = envLine(env.AUTOREPLY_REPLY_TO, OWNER_EMAIL);
    const idempotencyKey = createHash('sha256')
      .update(JSON.stringify({
        to: decision.email,
        source: String(data.source || ''),
        form: String(data['form-name'] || data.form_name || ''),
        name: String(data.name || ''),
        phone: String(data.phone || ''),
        note: String(data.headache || data.busywork || ''),
      }))
      .digest('hex');

    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [decision.email],
        reply_to: replyTo,
        subject: decision.message.subject,
        text: decision.message.text,
        html: decision.message.html,
      }),
    });

    if (!res.ok) {
      const detail = typeof res.text === 'function' ? await res.text().catch(() => '') : '';
      console.error('autoresponder: Resend rejected the thank-you email', res.status, String(detail).slice(0, 300));
      return { ok: true, sent: false, reason: 'provider-error' };
    }
    return { ok: true, sent: true };
  } catch (err) {
    console.error('autoresponder: thank-you email failed', err && err.message ? err.message : 'unknown error');
    return { ok: true, sent: false, reason: 'error' };
  }
}
